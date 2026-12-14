import { and, eq, isNull, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import {
  coupleMembers,
  couples,
  dateReminderLog,
  dateReminderPrefs,
  users,
  userSettings,
} from "@/db/schema";
import { TZ, addDays, dayMonthEs, inQuietHours, todayLima } from "@/lib/dates";
import { coupleDates } from "@/lib/fechas";

/**
 * «Recordarnos» en Nuestras fechas: avisos 5 días y 1 día antes de los mesarios (el primer año),
 * los aniversarios y los cumpleaños. La preferencia es de la pareja (cualquiera la cambia).
 * Los feriados no se avisan. El cumpleaños de una persona se le avisa solo a su pareja.
 */
export type DateReminderPrefs = { fiveDays: boolean; oneDay: boolean };
export const LEADS = [5, 1] as const;
/** Horas de Lima en las que se mandan (para no avisar de madrugada). */
export const SEND_FROM_HOUR = 9;
export const SEND_UNTIL_HOUR = 22;

export async function getDateReminderPrefs(db: Db, coupleId: string): Promise<DateReminderPrefs> {
  const [row] = await db
    .select({ fiveDays: dateReminderPrefs.fiveDays, oneDay: dateReminderPrefs.oneDay })
    .from(dateReminderPrefs)
    .where(eq(dateReminderPrefs.coupleId, coupleId));
  return row ?? { fiveDays: true, oneDay: true }; // por defecto, los dos activados
}

export async function saveDateReminderPrefs(
  db: Db,
  input: { coupleId: string; userId: string } & DateReminderPrefs,
): Promise<void> {
  const set = { fiveDays: input.fiveDays, oneDay: input.oneDay, updatedBy: input.userId };
  await db
    .insert(dateReminderPrefs)
    .values({ coupleId: input.coupleId, ...set })
    .onConflictDoUpdate({
      target: dateReminderPrefs.coupleId,
      set: { ...set, updatedAt: new Date() },
    });
}

type Event = { date: string; key: string; title: string; emoji: string; birthdayOf?: string };

/** Fechas de la pareja que caen exactamente dentro de `lead` días. */
export function eventsIn(
  input: {
    startedOn: string | null;
    members: { userId: string; name: string; birthDate: string | null }[];
  },
  today: string,
  lead: number,
): Event[] {
  const target = addDays(today, lead);
  const y = Number(target.slice(0, 4));
  const out: Event[] = [];
  for (const f of coupleDates(y, { startedOn: input.startedOn, birthdays: [] })) {
    if (f.date === target) out.push({ date: f.date, key: f.title, title: f.title, emoji: f.emoji });
  }
  for (const m of input.members) {
    if (!m.birthDate) continue;
    const [f] = coupleDates(y, {
      startedOn: null,
      birthdays: [{ name: m.name, date: m.birthDate }],
    });
    if (f?.date === target) {
      out.push({
        date: f.date,
        key: `cumple-${m.userId}`,
        title: f.title,
        emoji: "🎂",
        birthdayOf: m.userId,
      });
    }
  }
  return out;
}

function limaHour(now: Date): number {
  const h = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hour: "numeric",
    hourCycle: "h23",
  }).format(now);
  return Number(h) % 24;
}

function message(e: Event, lead: number, birthdayName: string | null): string {
  const when = lead === 1 ? "Mañana" : `En ${lead} días (el ${dayMonthEs(e.date)})`;
  if (birthdayName) {
    return lead === 1
      ? `Mañana es el cumpleaños de ${birthdayName} 🎂`
      : `En ${lead} días es el cumpleaños de ${birthdayName} (el ${dayMonthEs(e.date)}) 🎂`;
  }
  // "Quinto mesario", "¡Primer aniversario!", "¡2 años juntos!"
  const t = e.title.replace(/^¡|!$/g, "");
  return `${when}: ${t.charAt(0).toLowerCase()}${t.slice(1)} ${e.emoji}`;
}

/**
 * Lo llama el cron (una o varias veces al día). Manda cada aviso una sola vez por persona: el
 * registro se inserta antes de enviar y, si ya existía, no se manda. Respeta No molestar: a
 * quien está en ese horario no se le registra, así le llega en la siguiente llamada del día.
 */
export async function runDateReminders(
  db: Db,
  send: (
    userId: string,
    payload: { title: string; body: string; url: string; tag: string },
  ) => Promise<number>,
  now: Date = new Date(),
): Promise<{ checked: number; sent: number }> {
  const hour = limaHour(now);
  if (hour < SEND_FROM_HOUR || hour >= SEND_UNTIL_HOUR) return { checked: 0, sent: 0 };
  const today = todayLima(now);
  const rows = await db
    .select({
      coupleId: couples.id,
      startedOn: couples.startedOn,
      userId: users.id,
      name: users.name,
      birthDate: users.birthDate,
      fiveDays: dateReminderPrefs.fiveDays,
      oneDay: dateReminderPrefs.oneDay,
      dndStart: userSettings.dndStart,
      dndEnd: userSettings.dndEnd,
      tz: userSettings.timezone,
    })
    .from(couples)
    .innerJoin(
      coupleMembers,
      and(eq(coupleMembers.coupleId, couples.id), isNull(coupleMembers.leftAt)),
    )
    .innerJoin(users, eq(users.id, coupleMembers.userId))
    .leftJoin(userSettings, eq(userSettings.userId, users.id))
    .leftJoin(dateReminderPrefs, eq(dateReminderPrefs.coupleId, couples.id))
    .where(
      and(
        eq(couples.status, "active"),
        sql`exists (select 1 from push_subscriptions p where p.user_id = ${users.id})`,
      ),
    );
  // Agrupado por pareja; también hacen falta los dos miembros para los cumpleaños.
  const byCouple = new Map<string, typeof rows>();
  for (const r of rows) byCouple.set(r.coupleId, [...(byCouple.get(r.coupleId) ?? []), r]);
  const allMembers = await db
    .select({
      coupleId: coupleMembers.coupleId,
      userId: users.id,
      name: users.name,
      birthDate: users.birthDate,
    })
    .from(coupleMembers)
    .innerJoin(users, eq(users.id, coupleMembers.userId))
    .innerJoin(couples, eq(couples.id, coupleMembers.coupleId))
    .where(and(isNull(coupleMembers.leftAt), eq(couples.status, "active")));
  let sent = 0;
  for (const [coupleId, people] of byCouple) {
    const first = people[0];
    const members = allMembers
      .filter((m) => m.coupleId === coupleId)
      .map((m) => ({
        userId: m.userId,
        name: m.name.trim().split(/\s+/)[0] || "tu pareja",
        birthDate: m.birthDate,
      }));
    for (const lead of LEADS) {
      const on = lead === 5 ? (first.fiveDays ?? true) : (first.oneDay ?? true);
      if (!on) continue;
      for (const e of eventsIn({ startedOn: first.startedOn, members }, today, lead)) {
        for (const p of people) {
          if (e.birthdayOf === p.userId) continue; // a nadie se le avisa su propio cumpleaños
          if (inQuietHours(now, p.tz ?? TZ, p.dndStart ?? "23:00", p.dndEnd ?? "07:00")) continue;
          const logged = await db
            .insert(dateReminderLog)
            .values({ userId: p.userId, eventDate: e.date, eventKey: e.key, lead })
            .onConflictDoNothing()
            .returning({ userId: dateReminderLog.userId });
          if (!logged.length) continue; // ya se le avisó
          const who = e.birthdayOf
            ? (members.find((m) => m.userId === e.birthdayOf)?.name ?? null)
            : null;
          const n = await send(p.userId, {
            title: "Love uu",
            body: message(e, lead, who),
            url: "/fechas",
            tag: `fecha-${e.key}-${e.date}`,
          });
          if (n > 0) sent++;
        }
      }
    }
  }
  return { checked: byCouple.size, sent };
}
