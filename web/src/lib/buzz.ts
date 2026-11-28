import { and, asc, desc, eq, gt, isNull, ne, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { buzzes, coupleMembers, userSettings } from "@/db/schema";
import { inQuietHours } from "@/lib/dates";

export const BUZZ_PATTERNS = {
  toque: { name: "Toque", bars: [18, 18], vibrate: [200] },
  doble: { name: "Doble toque", bars: [14, 14, 0, 14, 14], vibrate: [120, 100, 120] },
  extrano: { name: "Te extraño", bars: [14, 14, 60], vibrate: [120, 100, 120, 100, 500] },
  llamame: {
    name: "Llámame",
    bars: [10, 10, 10, 10, 10],
    vibrate: [100, 80, 100, 80, 100, 80, 100, 80, 100],
  },
} as const;

export type BuzzPattern = keyof typeof BUZZ_PATTERNS;
export const BUZZ_PATTERN_IDS = Object.keys(BUZZ_PATTERNS) as [BuzzPattern, ...BuzzPattern[]];
/** Máximo de zumbidos seguidos de la misma persona sin que la otra responda. */
export const MAX_CONSECUTIVE = 5;

export type SendBuzzResult =
  { ok: true; left: number } | { ok: false; reason: "no-partner" | "off" | "quiet" | "limit" };

/** Zumbidos míos desde la última vez que mi pareja me mandó uno. */
async function consecutiveSent(db: Db, coupleId: string, userId: string): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(buzzes)
    .where(
      and(
        eq(buzzes.coupleId, coupleId),
        eq(buzzes.senderId, userId),
        gt(
          buzzes.createdAt,
          sql`coalesce((select max(created_at) from buzzes
                        where couple_id = ${coupleId}::uuid and sender_id <> ${userId}::uuid),
                       'epoch'::timestamptz)`,
        ),
      ),
    );
  return row?.n ?? 0;
}

export async function sendBuzz(
  db: Db,
  input: { coupleId: string; senderId: string; pattern: BuzzPattern; now?: Date },
): Promise<SendBuzzResult> {
  const { coupleId, senderId, pattern, now = new Date() } = input;

  const [partner] = await db
    .select({
      receiveBuzz: userSettings.receiveBuzz,
      dndStart: userSettings.dndStart,
      dndEnd: userSettings.dndEnd,
      timezone: userSettings.timezone,
    })
    .from(coupleMembers)
    .leftJoin(userSettings, eq(userSettings.userId, coupleMembers.userId))
    .where(
      and(
        eq(coupleMembers.coupleId, coupleId),
        ne(coupleMembers.userId, senderId),
        isNull(coupleMembers.leftAt),
      ),
    )
    .limit(1);
  if (!partner) return { ok: false, reason: "no-partner" };
  if (partner.receiveBuzz === false) return { ok: false, reason: "off" };
  if (
    inQuietHours(
      now,
      partner.timezone ?? "America/Lima",
      partner.dndStart ?? "23:00:00",
      partner.dndEnd ?? "07:00:00",
    )
  ) {
    return { ok: false, reason: "quiet" };
  }

  const sent = await consecutiveSent(db, coupleId, senderId);
  if (sent >= MAX_CONSECUTIVE) return { ok: false, reason: "limit" };

  await db.insert(buzzes).values({ coupleId, senderId, pattern });
  return { ok: true, left: MAX_CONSECUTIVE - sent - 1 };
}

/** Lo que muestra la pantalla Zumbido: cuántos me quedan y el último que recibí. */
export async function getBuzzState(db: Db, coupleId: string, userId: string) {
  const sent = await consecutiveSent(db, coupleId, userId);
  const [last] = await db
    .select({ pattern: buzzes.pattern, at: buzzes.createdAt })
    .from(buzzes)
    .where(and(eq(buzzes.coupleId, coupleId), ne(buzzes.senderId, userId)))
    .orderBy(desc(buzzes.createdAt))
    .limit(1);
  return { left: Math.max(0, MAX_CONSECUTIVE - sent), last: last ?? null };
}

/** Zumbidos que mi pareja me mandó después de `since` (para avisarme en la app abierta). */
export async function buzzesSince(db: Db, coupleId: string, userId: string, since: Date) {
  return db
    .select({ id: buzzes.id, pattern: buzzes.pattern, at: buzzes.createdAt })
    .from(buzzes)
    .where(
      and(eq(buzzes.coupleId, coupleId), ne(buzzes.senderId, userId), gt(buzzes.createdAt, since)),
    )
    .orderBy(asc(buzzes.createdAt))
    .limit(10);
}
