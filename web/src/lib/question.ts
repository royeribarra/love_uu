import { and, eq, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { answers, coupleQuestions, pets, questions } from "@/db/schema";
import { addDays } from "@/lib/dates";
import { addMilestone } from "@/lib/memories";

export const MAX_ANSWER = 500;
/** Los niveles de la mascota todavía no se muestran (faltan las imágenes de su crecimiento). */
export const SHOW_PET_LEVELS = false;
export const REACTIONS = ["❤️", "😂", "🥹", "😮"] as const;
export type Reaction = (typeof REACTIONS)[number];

/** Pregunta de hoy para la pareja. La primera persona que entra en el día la asigna. */
export async function ensureTodayQuestion(db: Db, coupleId: string, today: string) {
  // La menos usada por esta pareja; a igualdad, la que sigue en orden. Así no se repiten
  // hasta agotar todas.
  await db.execute(sql`
    insert into couple_questions (couple_id, question_id, day)
    select ${coupleId}::uuid, q.id, ${today}::date
    from questions q
    left join couple_questions cq on cq.question_id = q.id and cq.couple_id = ${coupleId}::uuid
    where q.plus_only = false
    group by q.id, q.position
    order by count(cq.id), q.position
    limit 1
    on conflict (couple_id, day) do nothing`);

  const [row] = await db
    .select({ id: coupleQuestions.id, day: coupleQuestions.day, text: questions.text })
    .from(coupleQuestions)
    .innerJoin(questions, eq(questions.id, coupleQuestions.questionId))
    .where(and(eq(coupleQuestions.coupleId, coupleId), eq(coupleQuestions.day, today)))
    .limit(1);
  if (!row) throw new Error("No hay preguntas cargadas");
  return row;
}

export type QuestionView = {
  coupleQuestionId: string;
  day: string;
  text: string;
  mine: { body: string; reaction: string | null; comment: string | null } | null;
  partnerAnswered: boolean;
  /** Solo viene si yo ya respondí: es la regla de revelación mutua. */
  partner: { body: string; reaction: string | null; comment: string | null } | null;
};

export async function getQuestionView(
  db: Db,
  input: { coupleId: string; userId: string; partnerId: string | null; today: string },
): Promise<QuestionView> {
  const q = await ensureTodayQuestion(db, input.coupleId, input.today);
  const rows = await db.select().from(answers).where(eq(answers.coupleQuestionId, q.id));
  const mine = rows.find((r) => r.userId === input.userId) ?? null;
  const theirs = input.partnerId ? rows.find((r) => r.userId === input.partnerId) : undefined;
  const pick = (r: typeof mine) =>
    r ? { body: r.body, reaction: r.reaction, comment: r.comment } : null;
  return {
    coupleQuestionId: q.id,
    day: q.day,
    text: q.text,
    mine: pick(mine),
    partnerAnswered: !!theirs,
    partner: mine && theirs ? pick(theirs) : null,
  };
}

export type AnswerResult =
  { ok: true; bothAnswered: boolean } | { ok: false; reason: "empty" | "already" };

/** Guarda mi respuesta. Si con ella ya respondieron los dos, suma el día a la racha. */
export async function answerQuestion(
  db: Db,
  input: { coupleId: string; userId: string; today: string; body: string },
): Promise<AnswerResult> {
  const body = input.body.trim().slice(0, MAX_ANSWER);
  if (!body) return { ok: false, reason: "empty" };
  const q = await ensureTodayQuestion(db, input.coupleId, input.today);

  const inserted = await db
    .insert(answers)
    .values({ coupleQuestionId: q.id, userId: input.userId, body })
    .onConflictDoNothing()
    .returning({ userId: answers.userId });
  if (inserted.length === 0) return { ok: false, reason: "already" }; // no se edita: ya se reveló

  const [{ n }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(answers)
    .where(eq(answers.coupleQuestionId, q.id));
  const bothAnswered = n >= 2;
  if (bothAnswered) await addStreakDay(db, input.coupleId, input.today);
  return { ok: true, bothAnswered };
}

/**
 * Suma un día a la racha. Idempotente en el mismo día (si los dos responden a la vez,
 * solo cuenta una vez). Si ayer no respondieron, la racha vuelve a 1. El nivel no baja.
 */
export async function addStreakDay(db: Db, coupleId: string, today: string): Promise<void> {
  const yesterday = addDays(today, -1);
  const [pet] = await db
    .update(pets)
    .set({
      streakDays: sql`case when ${pets.lastStreakOn} = ${yesterday}::date then ${pets.streakDays} + 1 else 1 end`,
      totalDays: sql`${pets.totalDays} + 1`,
      level: sql`least(10, 1 + (${pets.totalDays} + 1) / 7)`,
      lastStreakOn: today,
    })
    .where(
      and(
        eq(pets.coupleId, coupleId),
        sql`(${pets.lastStreakOn} is null or ${pets.lastStreakOn} < ${today}::date)`,
      ),
    )
    .returning({
      name: pets.name,
      streakDays: pets.streakDays,
      totalDays: pets.totalDays,
      level: pets.level,
    });
  if (!pet) return; // ya estaba contado hoy

  // Hitos que aparecen solos en Recuerdos.
  if ([7, 30, 100, 365].includes(pet.streakDays)) {
    await addMilestone(db, {
      coupleId,
      key: `streak-${pet.streakDays}`,
      title: pet.streakDays === 7 ? "Primera racha de 7 días" : `Racha de ${pet.streakDays} días`,
      day: today,
    });
  }
  // El nivel se sigue calculando (pets.level), pero ya no se crea el hito «subió al nivel N»:
  // los niveles no se muestran hasta tener las imágenes del crecimiento de la mascota. Para
  // volver a crearlo, pon SHOW_PET_LEVELS en true.
  if (SHOW_PET_LEVELS && pet.totalDays % 7 === 0 && pet.level > 1 && pet.level < 10) {
    await addMilestone(db, {
      coupleId,
      key: `level-${pet.level}`,
      title: `${pet.name} subió al nivel ${pet.level}`,
      day: today,
    });
  }
}

/** Racha que se muestra: si ayer no respondieron los dos (y hoy tampoco), ya se cortó. */
export function currentStreak(
  pet: { streakDays: number; lastStreakOn: string | null },
  today: string,
): number {
  if (!pet.lastStreakOn) return 0;
  return pet.lastStreakOn >= addDays(today, -1) ? pet.streakDays : 0;
}

/** Reacción y comentario a la respuesta de mi pareja (solo si ya respondí yo). */
export async function reactToPartner(
  db: Db,
  input: {
    coupleId: string;
    userId: string;
    partnerId: string;
    today: string;
    reaction?: Reaction | null;
    comment?: string | null;
  },
): Promise<boolean> {
  const q = await ensureTodayQuestion(db, input.coupleId, input.today);
  const [mine] = await db
    .select({ u: answers.userId })
    .from(answers)
    .where(and(eq(answers.coupleQuestionId, q.id), eq(answers.userId, input.userId)))
    .limit(1);
  if (!mine) return false;
  const set: { reaction?: string | null; comment?: string | null } = {};
  if (input.reaction !== undefined) set.reaction = input.reaction;
  if (input.comment !== undefined) set.comment = input.comment?.trim().slice(0, 200) || null;
  const res = await db
    .update(answers)
    .set(set)
    .where(and(eq(answers.coupleQuestionId, q.id), eq(answers.userId, input.partnerId)))
    .returning({ u: answers.userId });
  return res.length > 0;
}
