import { and, eq, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { moods, userSettings } from "@/db/schema";

export const MOODS = {
  mal: "Mal",
  bajon: "Bajón",
  normal: "Normal",
  bien: "Bien",
  feliz: "Feliz",
} as const;
export type Mood = keyof typeof MOODS;
export const MOOD_IDS = Object.keys(MOODS) as [Mood, ...Mood[]];
export const MAX_NOTE = 200;

export async function getMyMood(db: Db, userId: string, day: string) {
  const [row] = await db
    .select()
    .from(moods)
    .where(and(eq(moods.userId, userId), eq(moods.day, day)))
    .limit(1);
  return row ?? null;
}

/** Guarda solo lo que viene (ánimo, nota o cuidados) en el registro del día. */
export async function saveMood(
  db: Db,
  input: { userId: string; day: string; mood?: Mood | null; note?: string; needsCare?: boolean },
): Promise<void> {
  const set: Partial<typeof moods.$inferInsert> = {};
  if (input.mood !== undefined) set.mood = input.mood;
  if (input.note !== undefined) set.privateNote = input.note.trim().slice(0, MAX_NOTE) || null;
  if (input.needsCare !== undefined) set.needsCare = input.needsCare;
  await db
    .insert(moods)
    .values({ userId: input.userId, day: input.day, ...set })
    .onConflictDoUpdate({ target: [moods.userId, moods.day], set });
}

export type PartnerMood = { mood: string | null; needsCare: boolean };

/** Lo que mi pareja me deja ver hoy. La nota privada nunca sale de aquí. */
export async function getPartnerMood(db: Db, partnerId: string, day: string): Promise<PartnerMood> {
  const [row] = await db
    .select({
      mood: moods.mood,
      needsCare: moods.needsCare,
      shareMood: userSettings.shareMood,
      shareCare: userSettings.shareCareMode,
    })
    .from(moods)
    .leftJoin(userSettings, eq(userSettings.userId, moods.userId))
    .where(and(eq(moods.userId, partnerId), eq(moods.day, day)))
    .limit(1);
  if (!row) return { mood: null, needsCare: false };
  return {
    mood: row.shareMood !== false && row.mood ? MOODS[row.mood] : null,
    needsCare: row.shareCare !== false && row.needsCare,
  };
}

/**
 * «Necesito cuidados»: ¿hay que avisarle a la pareja? Sí, la primera vez del día que se activa y
 * solo si la persona comparte el modo cuidados (Ajustes). Se marca en el mismo UPDATE que lo
 * decide: apagarlo y volver a prenderlo no manda otro aviso ese día.
 */
export async function claimCareNotification(db: Db, userId: string, day: string): Promise<boolean> {
  const res = (await db.execute(sql`
    update moods m set care_notified_at = now()
    where m.user_id = ${userId}::uuid and m.day = ${day}::date
      and m.needs_care and m.care_notified_at is null
      and coalesce((select s.share_care_mode from user_settings s where s.user_id = m.user_id), true)
    returning m.user_id`)) as unknown as { rows: unknown[] };
  return res.rows.length > 0;
}
