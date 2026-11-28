import "server-only";
import { and, count, desc, eq, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { cycleConsents, cycleEntries } from "@/db/schema";
import { decryptJson, encryptJson } from "@/lib/crypto";
import { addDays, daysBetween, todayLima } from "@/lib/dates";

export const DEFAULT_CYCLE_DAYS = 28;
const MIN_CYCLE = 15;
const MAX_CYCLE = 60;
const MAX_ENTRIES = 60;
/** No se aceptan inicios de más de ~13 meses atrás. */
const MAX_AGE_DAYS = 400;

type Payload = { start: string };

const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

/* ───────────── Cálculo (sin base de datos) ───────────── */

export type Prediction = {
  avg: number;
  /** Inicio previsto del próximo período. */
  next: string | null;
  daysUntil: number | null;
  lastStart: string | null;
  /** Cuántos ciclos reales se usaron para el promedio (0 = se usa el valor por defecto). */
  basedOn: number;
};

/**
 * Promedio de los últimos ciclos (entre 15 y 60 días) y próximo inicio. Con menos de dos
 * registros se usa 28 días. Es solo una estimación para recordatorios, no un dato médico.
 */
export function predict(starts: string[], today: string): Prediction {
  const sorted = [...new Set(starts)].sort(); // de más viejo a más nuevo
  const gaps: number[] = [];
  for (let i = 1; i < sorted.length; i++) gaps.push(daysBetween(sorted[i - 1], sorted[i]));
  const valid = gaps.filter((g) => g >= MIN_CYCLE && g <= MAX_CYCLE).slice(-6);
  const avg = valid.length
    ? Math.round(valid.reduce((a, b) => a + b, 0) / valid.length)
    : DEFAULT_CYCLE_DAYS;
  const lastStart = sorted.at(-1) ?? null;
  if (!lastStart) return { avg, next: null, daysUntil: null, lastStart: null, basedOn: 0 };
  let next = addDays(lastStart, avg);
  // Si el previsto ya pasó sin registrar uno nuevo, se avanza de ciclo en ciclo hasta el futuro.
  while (next < today) next = addDays(next, avg);
  return { avg, next, daysUntil: daysBetween(today, next), lastStart, basedOn: valid.length };
}

/** ¿Estamos cerca del inicio previsto (2 días antes o 2 después) o en los primeros días tras un inicio? */
export function nearPeriod(p: Prediction, today: string): boolean {
  if (p.daysUntil !== null && p.daysUntil <= 2) return true;
  if (p.lastStart) {
    const since = daysBetween(p.lastStart, today);
    if (since >= 0 && since <= 3) return true;
  }
  return false;
}

/* ───────────── Datos ───────────── */

export async function getConsent(db: Db, userId: string) {
  const [row] = await db
    .select()
    .from(cycleConsents)
    .where(eq(cycleConsents.userId, userId))
    .limit(1);
  return row ?? null;
}

/** Fechas descifradas, de la más nueva a la más vieja. */
export async function listPeriods(db: Db, userId: string) {
  const rows = await db
    .select({ id: cycleEntries.id, token: cycleEntries.encryptedPayload })
    .from(cycleEntries)
    .where(eq(cycleEntries.userId, userId))
    .orderBy(desc(cycleEntries.createdAt));
  const out: { id: string; start: string }[] = [];
  for (const r of rows) {
    try {
      out.push({ id: r.id, start: decryptJson<Payload>(r.token, userId).start });
    } catch {
      /* un dato dañado no debe tumbar la pantalla */
    }
  }
  return out.sort((a, b) => b.start.localeCompare(a.start));
}

export type ActivateResult = { ok: true } | { ok: false; reason: "consent" };

/** Activar exige aceptar guardar las fechas. "Sugerir cuidados" es opcional. */
export async function activateCycle(
  db: Db,
  input: { userId: string; acceptStorage: boolean; suggestCare: boolean },
): Promise<ActivateResult> {
  if (!input.acceptStorage) return { ok: false, reason: "consent" };
  await db
    .insert(cycleConsents)
    .values({ userId: input.userId, acceptedAt: new Date(), suggestCareMode: input.suggestCare })
    .onConflictDoUpdate({
      target: cycleConsents.userId,
      set: { suggestCareMode: input.suggestCare },
    });
  return { ok: true };
}

export async function setSuggestCare(db: Db, userId: string, value: boolean) {
  await db
    .update(cycleConsents)
    .set({ suggestCareMode: value })
    .where(eq(cycleConsents.userId, userId));
}

export type AddResult =
  { ok: true; duplicate: boolean } | { ok: false; reason: "consent" | "date" | "limit" };

export async function addPeriod(
  db: Db,
  input: { userId: string; start: string; today?: string },
): Promise<AddResult> {
  const today = input.today ?? todayLima();
  if (!(await getConsent(db, input.userId))) return { ok: false, reason: "consent" };
  if (
    !isDay(input.start) ||
    input.start > today ||
    daysBetween(input.start, today) > MAX_AGE_DAYS
  ) {
    return { ok: false, reason: "date" };
  }
  const existing = await listPeriods(db, input.userId);
  if (existing.some((e) => e.start === input.start)) return { ok: true, duplicate: true };
  const [{ n }] = await db
    .select({ n: count() })
    .from(cycleEntries)
    .where(eq(cycleEntries.userId, input.userId));
  if (n >= MAX_ENTRIES) return { ok: false, reason: "limit" };
  await db.insert(cycleEntries).values({
    userId: input.userId,
    encryptedPayload: encryptJson({ start: input.start } satisfies Payload, input.userId),
  });
  return { ok: true, duplicate: false };
}

export async function deletePeriod(db: Db, userId: string, id: string): Promise<boolean> {
  const res = await db
    .delete(cycleEntries)
    .where(and(eq(cycleEntries.id, id), eq(cycleEntries.userId, userId)))
    .returning({ id: cycleEntries.id });
  return res.length > 0;
}

/** Desactivar borra todas las fechas y el consentimiento. */
export async function deactivateCycle(db: Db, userId: string): Promise<void> {
  await db.delete(cycleEntries).where(eq(cycleEntries.userId, userId));
  await db.delete(cycleConsents).where(eq(cycleConsents.userId, userId));
}

/** Para la pantalla Ánimo: ¿conviene sugerir "necesito cuidados" hoy? Nunca revela fechas. */
export async function shouldSuggestCare(db: Db, userId: string, today: string): Promise<boolean> {
  const consent = await getConsent(db, userId);
  if (!consent?.suggestCareMode) return false;
  const periods = await listPeriods(db, userId);
  if (periods.length === 0) return false;
  return nearPeriod(
    predict(
      periods.map((p) => p.start),
      today,
    ),
    today,
  );
}

/* ───────────── Recordatorio (lo llama el cron diario) ───────────── */

/**
 * Un día antes del inicio previsto manda un aviso neutro ("un recordatorio para ti"): el texto
 * se ve en la pantalla bloqueada, así que no dice de qué se trata.
 */
export async function runCycleReminders(
  db: Db,
  send: (
    userId: string,
    payload: { title: string; body: string; url: string; tag: string },
  ) => Promise<number>,
  now: Date = new Date(),
): Promise<{ checked: number; sent: number }> {
  const today = todayLima(now);
  const res = (await db.execute(sql`
    select c.user_id as id, c.last_reminder_for::text as last
    from cycle_consents c
    where exists (select 1 from push_subscriptions p where p.user_id = c.user_id)`)) as unknown as {
    rows: { id: string; last: string | null }[];
  };
  let sent = 0;
  for (const u of res.rows) {
    const periods = await listPeriods(db, u.id);
    if (periods.length === 0) continue;
    const p = predict(
      periods.map((x) => x.start),
      today,
    );
    if (p.daysUntil !== 1 || !p.next || u.last === p.next) continue;
    const n = await send(u.id, {
      title: "Love uu",
      body: "Un recordatorio para ti 💛",
      url: "/ciclo",
      tag: "recordatorio",
    });
    await db
      .update(cycleConsents)
      .set({ lastReminderFor: p.next })
      .where(eq(cycleConsents.userId, u.id));
    if (n > 0) sent++;
  }
  return { checked: res.rows.length, sent };
}
