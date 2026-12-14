import { and, count, desc, eq, gt, isNull } from "drizzle-orm";
import type { Db } from "@/db/types";
import { feedback, users } from "@/db/schema";

/**
 * «Ayúdanos a mejorar» (al final de Yo): comentarios abiertos para el equipo. Solo los lee la
 * administración (/admin/comentarios); la pareja nunca los ve.
 */
export const MAX_FEEDBACK = 1000;
/** Para que no se use como chat ni se llene la bandeja. */
export const FEEDBACK_PER_DAY = 10;

export type SendFeedbackResult = { ok: true } | { ok: false; reason: "empty" | "rate" };

export async function sendFeedback(
  db: Db,
  input: { userId: string; body: string; now?: Date },
): Promise<SendFeedbackResult> {
  const body = input.body.trim().slice(0, MAX_FEEDBACK);
  if (!body) return { ok: false, reason: "empty" };
  const now = input.now ?? new Date();
  const [r] = await db
    .select({ n: count() })
    .from(feedback)
    .where(
      and(
        eq(feedback.userId, input.userId),
        gt(feedback.createdAt, new Date(now.getTime() - 24 * 3_600_000)),
      ),
    );
  if ((r?.n ?? 0) >= FEEDBACK_PER_DAY) return { ok: false, reason: "rate" };
  await db.insert(feedback).values({ userId: input.userId, body, createdAt: now });
  return { ok: true };
}

/** Para la administración: los más nuevos primero, con el nombre de quien escribió. */
export async function listFeedbackForAdmin(
  db: Db,
  opts: { unreadOnly?: boolean; limit?: number } = {},
) {
  return db
    .select({
      id: feedback.id,
      body: feedback.body,
      createdAt: feedback.createdAt,
      readAt: feedback.readAt,
      name: users.name,
      email: users.email,
    })
    .from(feedback)
    .innerJoin(users, eq(users.id, feedback.userId))
    .where(opts.unreadOnly ? isNull(feedback.readAt) : undefined)
    .orderBy(desc(feedback.createdAt))
    .limit(Math.min(opts.limit ?? 100, 300));
}

export async function unreadFeedbackCount(db: Db): Promise<number> {
  const [r] = await db.select({ n: count() }).from(feedback).where(isNull(feedback.readAt));
  return Number(r?.n ?? 0);
}

export async function markFeedbackRead(db: Db, id: string, read: boolean): Promise<void> {
  await db
    .update(feedback)
    .set({ readAt: read ? new Date() : null })
    .where(eq(feedback.id, id));
}
