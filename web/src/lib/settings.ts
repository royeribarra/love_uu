import { eq } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db/types";
import { userSettings } from "@/db/schema";

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const settingsPatch = z
  .object({
    questionTime: hhmm,
    receiveBuzz: z.boolean(),
    dndStart: hhmm,
    dndEnd: hhmm,
    shareMood: z.boolean(),
    shareCareMode: z.boolean(),
  })
  .partial()
  .strict();
export type SettingsPatch = z.infer<typeof settingsPatch>;

export async function getSettings(db: Db, userId: string) {
  const [row] = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);
  if (row) return row;
  const [created] = await db.insert(userSettings).values({ userId }).returning();
  return created;
}

export async function updateSettings(db: Db, userId: string, patch: SettingsPatch) {
  if (Object.keys(patch).length === 0) return;
  await getSettings(db, userId); // asegura la fila
  await db.update(userSettings).set(patch).where(eq(userSettings.userId, userId));
}

/** "23:00:00" -> "11 p. m.", "07:30" -> "7:30 a. m." */
export function hourLabel(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const suffix = h < 12 ? "a. m." : "p. m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m ? `${h12}:${String(m).padStart(2, "0")} ${suffix}` : `${h12} ${suffix}`;
}
