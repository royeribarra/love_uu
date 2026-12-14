import { and, eq, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { planAnswers } from "@/db/schema";

export const CARDS_PER_WEEK = 5;

/** Los 5 planes de la semana para esta pareja (fijos durante la semana, distintos cada semana). */
export async function weekCards(db: Db, coupleId: string, week: string) {
  const res = (await db.execute(sql`
    select id, text from plan_cards
    where active = true
    order by md5(id::text || ${coupleId} || ${week})
    limit ${CARDS_PER_WEEK}`)) as unknown as { rows: { id: string; text: string }[] };
  return res.rows;
}

export type PlansView = {
  cards: { id: string; text: string }[];
  /** Mis respuestas: id del plan -> sí/no. */
  mine: Record<string, boolean>;
  partnerDone: boolean;
  /** Planes en los que los dos dijeron sí. Los "no" de la pareja nunca salen de aquí. */
  matches: string[];
  /** Los mismos planes en común, con su id (para agendarlos, marcarlos o sortearlos). */
  matchCards: { id: string; text: string }[];
};

export async function getPlansView(
  db: Db,
  input: { coupleId: string; userId: string; partnerId: string | null; week: string },
): Promise<PlansView> {
  const cards = await weekCards(db, input.coupleId, input.week);
  const ids = new Set(cards.map((c) => c.id));
  const rows = (
    await db
      .select()
      .from(planAnswers)
      .where(and(eq(planAnswers.coupleId, input.coupleId), eq(planAnswers.weekStart, input.week)))
  ).filter((r) => ids.has(r.planCardId));

  const mine: Record<string, boolean> = {};
  const partnerYes = new Set<string>();
  let partnerCount = 0;
  for (const r of rows) {
    if (r.userId === input.userId) mine[r.planCardId] = r.yes;
    else if (r.userId === input.partnerId) {
      partnerCount++;
      if (r.yes) partnerYes.add(r.planCardId);
    }
  }
  const matchCards = cards.filter((c) => mine[c.id] === true && partnerYes.has(c.id));
  return {
    cards,
    mine,
    partnerDone: partnerCount >= cards.length,
    matches: matchCards.map((c) => c.text),
    matchCards,
  };
}

export async function answerPlan(
  db: Db,
  input: { coupleId: string; userId: string; week: string; planCardId: string; yes: boolean },
): Promise<boolean> {
  const cards = await weekCards(db, input.coupleId, input.week);
  if (!cards.some((c) => c.id === input.planCardId)) return false;
  await db
    .insert(planAnswers)
    .values({
      coupleId: input.coupleId,
      userId: input.userId,
      planCardId: input.planCardId,
      weekStart: input.week,
      yes: input.yes,
    })
    .onConflictDoUpdate({
      target: [
        planAnswers.coupleId,
        planAnswers.userId,
        planAnswers.planCardId,
        planAnswers.weekStart,
      ],
      set: { yes: input.yes },
    });
  return true;
}

export async function resetMyPlans(
  db: Db,
  input: { coupleId: string; userId: string; week: string },
): Promise<void> {
  await db
    .delete(planAnswers)
    .where(
      and(
        eq(planAnswers.coupleId, input.coupleId),
        eq(planAnswers.userId, input.userId),
        eq(planAnswers.weekStart, input.week),
      ),
    );
}
