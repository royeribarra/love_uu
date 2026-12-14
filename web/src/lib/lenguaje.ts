import { eq } from "drizzle-orm";
import type { Db } from "@/db/types";
import { loveLanguage } from "@/db/schema";
import { rankLangs, validPicks, type Lang } from "@/lib/lenguaje-data";
export * from "@/lib/lenguaje-data";

/**
 * Test del lenguaje del amor (preguntas propias de Love uu, no el cuestionario oficial).
 * El resultado es de la persona; la pareja lo ve en «Conoce a…» solo si `share` está activado.
 * Los datos del test viven aquí para que el servidor valide las respuestas y calcule el resultado.
 */
export type LenguajeResult = { picks: Lang[]; top: Lang; share: boolean };

export async function getLoveLanguage(db: Db, userId: string): Promise<LenguajeResult | null> {
  const [row] = await db.select().from(loveLanguage).where(eq(loveLanguage.userId, userId));
  if (!row || !validPicks(row.picks)) return null;
  return { picks: row.picks, top: row.top as Lang, share: row.share };
}

/** Lo que ve la pareja: el lenguaje principal, solo si la persona eligió mostrarlo. */
export async function getSharedLoveLanguage(db: Db, userId: string): Promise<Lang | null> {
  const r = await getLoveLanguage(db, userId);
  return r?.share ? r.top : null;
}

/** Guarda el test terminado. Rehacerlo reemplaza el resultado y conserva si se comparte. */
export async function saveLoveLanguage(
  db: Db,
  input: { userId: string; picks: unknown },
): Promise<LenguajeResult | null> {
  if (!validPicks(input.picks)) return null;
  const picks = input.picks;
  const top = rankLangs(picks)[0].l;
  const [row] = await db
    .insert(loveLanguage)
    .values({ userId: input.userId, picks, top })
    .onConflictDoUpdate({ target: loveLanguage.userId, set: { picks, top, updatedAt: new Date() } })
    .returning({ share: loveLanguage.share });
  return { picks, top, share: row.share };
}

export async function setLoveLanguageShare(
  db: Db,
  input: { userId: string; share: boolean },
): Promise<boolean> {
  const res = await db
    .update(loveLanguage)
    .set({ share: input.share, updatedAt: new Date() })
    .where(eq(loveLanguage.userId, input.userId))
    .returning({ userId: loveLanguage.userId });
  return res.length > 0;
}
