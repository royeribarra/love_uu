import { and, asc, eq, gte, isNull, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { coupleMembers, couplePlans, planCards, planSpins } from "@/db/schema";
import { TZ, addDays } from "@/lib/dates";

/**
 * «Nuestros planes»: agendar los planes en los que coincidieron, marcarlos como cumplidos y la
 * ruleta (3 intentos por pareja y por día). Todo es de la pareja: los dos ven lo mismo.
 * Solo se puede actuar sobre los planes en común de esta semana (`matchIds`).
 */
export const MAX_SPINS = 3;
/** Hasta cuándo se puede agendar. */
export const MAX_DAYS_AHEAD = 365;
/** Perú no tiene horario de verano: Lima siempre es UTC-5. */
const LIMA_OFFSET = "-05:00";

export type PlanState = {
  /** id del plan -> fecha y hora (de Lima) en que lo agendaron. */
  agenda: Record<string, { date: string; time: string }>;
  /** ids de los planes que ya cumplieron. */
  done: string[];
  /** Ruleta de hoy: intentos usados y el último plan que salió. */
  spins: { n: number; pick: string | null };
};

function limaParts(d: Date): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const v = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return { date: `${v("year")}-${v("month")}-${v("day")}`, time: `${v("hour")}:${v("minute")}` };
}

export async function getPlanState(db: Db, coupleId: string, today: string): Promise<PlanState> {
  const [rows, [spin]] = await Promise.all([
    db.select().from(couplePlans).where(eq(couplePlans.coupleId, coupleId)),
    db
      .select()
      .from(planSpins)
      .where(and(eq(planSpins.coupleId, coupleId), eq(planSpins.day, today))),
  ]);
  const agenda: PlanState["agenda"] = {};
  const done: string[] = [];
  for (const r of rows) {
    if (r.scheduledAt) agenda[r.planCardId] = limaParts(r.scheduledAt);
    if (r.doneAt) done.push(r.planCardId);
  }
  return { agenda, done, spins: { n: spin?.count ?? 0, pick: spin?.pickCardId ?? null } };
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export type ScheduleResult = { ok: true } | { ok: false; reason: "plan" | "date" };

export async function schedulePlan(
  db: Db,
  input: {
    coupleId: string;
    userId: string;
    planCardId: string;
    matchIds: string[];
    date: string;
    time: string;
    today: string;
  },
): Promise<ScheduleResult> {
  if (!input.matchIds.includes(input.planCardId)) return { ok: false, reason: "plan" };
  const { date, time, today } = input;
  if (!DATE.test(date) || !TIME.test(time) || Number.isNaN(Date.parse(date))) {
    return { ok: false, reason: "date" };
  }
  if (date < today || date > addDays(today, MAX_DAYS_AHEAD)) return { ok: false, reason: "date" };
  const at = new Date(`${date}T${time}:00${LIMA_OFFSET}`);
  await db
    .insert(couplePlans)
    .values({
      coupleId: input.coupleId,
      planCardId: input.planCardId,
      scheduledAt: at,
      scheduledBy: input.userId,
    })
    .onConflictDoUpdate({
      target: [couplePlans.coupleId, couplePlans.planCardId],
      set: {
        scheduledAt: at,
        scheduledBy: input.userId,
        // Fecha nueva: los recordatorios se vuelven a mandar.
        remindedDayAt: null,
        remindedHoursAt: null,
        updatedAt: new Date(),
      },
    });
  return { ok: true };
}

/** Marca el plan como cumplido. Repetirlo no cambia nada. */
export async function markPlanDone(
  db: Db,
  input: { coupleId: string; userId: string; planCardId: string; matchIds: string[] },
): Promise<boolean> {
  if (!input.matchIds.includes(input.planCardId)) return false;
  const now = new Date();
  await db
    .insert(couplePlans)
    .values({
      coupleId: input.coupleId,
      planCardId: input.planCardId,
      doneAt: now,
      doneBy: input.userId,
    })
    .onConflictDoUpdate({
      target: [couplePlans.coupleId, couplePlans.planCardId],
      set: {
        doneAt: sql`coalesce(${couplePlans.doneAt}, ${now.toISOString()}::timestamptz)`,
        doneBy: sql`coalesce(${couplePlans.doneBy}, ${input.userId}::uuid)`,
        updatedAt: now,
      },
    });
  return true;
}

export type SpinResult =
  | { ok: true; n: number; pick: string }
  | { ok: false; reason: "no-plans" | "no-spins"; n: number; pick: string | null };

/**
 * Gira la ruleta en el servidor: elige un plan en común (distinto del anterior si hay más de
 * uno) y gasta un intento. El límite de 3 se comprueba en el mismo UPSERT.
 */
export async function spinPlans(
  db: Db,
  input: { coupleId: string; today: string; matchIds: string[]; random?: () => number },
): Promise<SpinResult> {
  const current = (await getPlanState(db, input.coupleId, input.today)).spins;
  if (!input.matchIds.length) return { ok: false, reason: "no-plans", ...current };
  if (current.n >= MAX_SPINS) return { ok: false, reason: "no-spins", ...current };
  const options =
    input.matchIds.length > 1 ? input.matchIds.filter((id) => id !== current.pick) : input.matchIds;
  const pick = options[Math.floor((input.random ?? Math.random)() * options.length)];
  const res = (await db.execute(sql`
    insert into plan_spins (couple_id, day, count, pick_card_id)
    values (${input.coupleId}::uuid, ${input.today}::date, 1, ${pick}::uuid)
    on conflict (couple_id, day) do update
      set count = plan_spins.count + 1, pick_card_id = excluded.pick_card_id, updated_at = now()
      where plan_spins.count < ${MAX_SPINS}
    returning count`)) as unknown as { rows: { count: number }[] };
  if (!res.rows.length) {
    const after = (await getPlanState(db, input.coupleId, input.today)).spins;
    return { ok: false, reason: "no-spins", ...after };
  }
  return { ok: true, n: Number(res.rows[0].count), pick };
}

/* ───────────── Agenda en Nuestras fechas y recordatorios ───────────── */

export type ScheduledPlan = { planCardId: string; text: string; date: string; time: string };

/** Planes agendados desde hoy (hora de Lima) que todavía no cumplen, del más cercano al más lejano. */
export async function listScheduledPlans(
  db: Db,
  coupleId: string,
  today: string,
): Promise<ScheduledPlan[]> {
  const from = new Date(`${today}T00:00:00${LIMA_OFFSET}`);
  const rows = await db
    .select({ id: couplePlans.planCardId, text: planCards.text, at: couplePlans.scheduledAt })
    .from(couplePlans)
    .innerJoin(planCards, eq(planCards.id, couplePlans.planCardId))
    .where(
      and(
        eq(couplePlans.coupleId, coupleId),
        isNull(couplePlans.doneAt),
        gte(couplePlans.scheduledAt, from),
      ),
    )
    .orderBy(asc(couplePlans.scheduledAt));
  return rows.map((r) => ({ planCardId: r.id, text: r.text, ...limaParts(r.at!) }));
}

const HOUR = 3_600_000;
type Due = { couple_id: string; plan_card_id: string; text: string; scheduled_at: Date | string };

/**
 * Recordatorios de los planes agendados, a los dos: 1 día antes ("Hoy" o "Mañana") y 2 horas antes. La ruta del cron
 * puede llamarlo muchas veces (lo ideal es cada 15 minutos). Cada aviso se marca en el mismo
 * UPDATE que lo elige, así dos llamadas a la vez no lo mandan dos veces. Si el plan está a menos
 * de 2 horas, no se manda el de "mañana". Solo espacios activos y planes sin cumplir.
 */
export async function runPlanReminders(
  db: Db,
  send: (
    userId: string,
    payload: { title: string; body: string; url: string; tag: string },
  ) => Promise<number>,
  now: Date = new Date(),
): Promise<{ day: number; hours: number; sent: number }> {
  const pick = async (kind: "day" | "hours"): Promise<Due[]> => {
    const col = kind === "day" ? sql`reminded_day_at` : sql`reminded_hours_at`;
    const lo = kind === "day" ? 2 * HOUR : 0; // "mañana": entre 24 h y 2 h antes
    const hi = kind === "day" ? 24 * HOUR : 2 * HOUR;
    const res = (await db.execute(sql`
      update couple_plans cp set ${col} = ${now.toISOString()}::timestamptz
      from plan_cards pc, couples c
      where pc.id = cp.plan_card_id and c.id = cp.couple_id and c.status = 'active'
        and cp.done_at is null and ${col} is null
        and cp.scheduled_at > ${new Date(now.getTime() + lo).toISOString()}::timestamptz
        and cp.scheduled_at <= ${new Date(now.getTime() + hi).toISOString()}::timestamptz
      returning cp.couple_id, cp.plan_card_id, pc.text, cp.scheduled_at`)) as unknown as {
      rows: Due[];
    };
    return res.rows;
  };
  const day = await pick("day");
  const hours = await pick("hours");
  let sent = 0;
  for (const [kind, list] of [
    ["day", day],
    ["hours", hours],
  ] as const) {
    for (const p of list) {
      const { date, time } = limaParts(new Date(p.scheduled_at));
      // Dentro de 24 h puede caer hoy mismo (un plan de la noche avisado en la mañana).
      const when = date === limaParts(now).date ? "Hoy" : "Mañana";
      const members = await db
        .select({ userId: coupleMembers.userId })
        .from(coupleMembers)
        .where(and(eq(coupleMembers.coupleId, p.couple_id), isNull(coupleMembers.leftAt)));
      for (const m of members) {
        const n = await send(m.userId, {
          title: "Love uu",
          body:
            kind === "day"
              ? `${when} tienen «${p.text}» a las ${time} 💞`
              : `En 2 horas: «${p.text}» a las ${time} 💞`,
          url: "/planes",
          tag: `plan-${p.plan_card_id}`,
        });
        if (n > 0) sent++;
      }
    }
  }
  return { day: day.length, hours: hours.length, sent };
}
