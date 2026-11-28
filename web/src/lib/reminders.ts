import { eq, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { userSettings } from "@/db/schema";
import { inQuietHours, todayLima } from "@/lib/dates";

/** Minutos después de la hora elegida durante los que aún se manda el recordatorio. */
export const REMINDER_WINDOW_MIN = 4 * 60;

type Candidate = {
  user_id: string;
  question_time: string;
  dnd_start: string;
  dnd_end: string;
  timezone: string;
  last_question_push_on: string | null;
};

function minutesOfDay(date: Date, tz: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return get("hour") * 60 + get("minute");
}

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/**
 * Manda "ya está la pregunta de hoy" a quien tiene avisos activados, ya pasó su hora elegida
 * (y dentro de la ventana), no está en No molestar y todavía no respondió. Una vez por día.
 * Se puede llamar muchas veces al día: el marcador `last_question_push_on` evita repetir.
 */
export async function runQuestionReminders(
  db: Db,
  send: (
    userId: string,
    payload: { title: string; body: string; url: string; tag: string },
  ) => Promise<number>,
  now: Date = new Date(),
): Promise<{ checked: number; sent: number }> {
  const day = todayLima(now);
  const res = (await db.execute(sql`
    select s.user_id, s.question_time, s.dnd_start, s.dnd_end, s.timezone, s.last_question_push_on
    from user_settings s
    join couple_members m on m.user_id = s.user_id and m.left_at is null
    join couples c on c.id = m.couple_id and c.status = 'active'
    where exists (select 1 from push_subscriptions p where p.user_id = s.user_id)
      and (s.last_question_push_on is null or s.last_question_push_on < ${day}::date)
      and not exists (
        select 1 from couple_questions cq
        join answers a on a.couple_question_id = cq.id and a.user_id = s.user_id
        where cq.couple_id = c.id and cq.day = ${day}::date)`)) as unknown as { rows: Candidate[] };

  let sent = 0;
  for (const u of res.rows) {
    const mins = minutesOfDay(now, u.timezone);
    const start = toMin(u.question_time);
    const due = mins >= start && mins < start + REMINDER_WINDOW_MIN;
    if (!due) continue;
    if (inQuietHours(now, u.timezone, u.dnd_start, u.dnd_end)) continue;
    const n = await send(u.user_id, {
      title: "Love uu",
      body: "Ya está la pregunta de hoy 💛",
      url: "/pregunta",
      tag: "pregunta-del-dia",
    });
    // Se marca aunque no haya dispositivos que respondan: no insistimos hasta mañana.
    await db
      .update(userSettings)
      .set({ lastQuestionPushOn: day })
      .where(eq(userSettings.userId, u.user_id));
    if (n > 0) sent++;
  }
  return { checked: res.rows.length, sent };
}
