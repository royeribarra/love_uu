import { and, eq } from "drizzle-orm";
import type { Db } from "@/db/types";
import { aboutMe } from "@/db/schema";

/**
 * «Conóceme»: preguntas cortas para que la pareja te conozca. Las respuestas son tuyas y las ve
 * tu pareja en «Conoce a…» (/pareja). Están aquí, y no en el componente, para que el servidor
 * valide los ids.
 */
export const PREGUNTAS = [
  { id: "comida", q: "¿Qué te gusta comer?", ph: "Tu comida favorita" },
  { id: "lugar", q: "¿Cuál es tu lugar favorito?", ph: "Un lugar que te haga feliz" },
  { id: "sueno", q: "¿Cuál es tu sueño?", ph: "Algo que quieras lograr" },
  { id: "cancion", q: "¿Qué canción te representa?", ph: "Una canción" },
  { id: "risa", q: "¿Qué te hace reír siempre?", ph: "Algo que nunca falla" },
  { id: "domingo", q: "¿Cómo te gusta pasar un domingo?", ph: "Tu plan ideal" },
] as const;
export type PreguntaId = (typeof PREGUNTAS)[number]["id"];
export const PREGUNTA_IDS = PREGUNTAS.map((p) => p.id) as [PreguntaId, ...PreguntaId[]];
export const MAX_ANSWER_ABOUT = 120;

/** Respuestas de una persona: id de la pregunta -> respuesta. */
export async function getAboutMe(db: Db, userId: string): Promise<Record<string, string>> {
  const rows = await db
    .select({ id: aboutMe.questionId, a: aboutMe.answer })
    .from(aboutMe)
    .where(eq(aboutMe.userId, userId));
  return Object.fromEntries(rows.map((r) => [r.id, r.a]));
}

/** Guarda una respuesta. Vacía = se borra. */
export async function saveAboutMe(
  db: Db,
  input: { userId: string; questionId: PreguntaId; answer: string },
): Promise<void> {
  const answer = input.answer.trim().replace(/\s+/g, " ").slice(0, MAX_ANSWER_ABOUT);
  if (!answer) {
    await db
      .delete(aboutMe)
      .where(and(eq(aboutMe.userId, input.userId), eq(aboutMe.questionId, input.questionId)));
    return;
  }
  await db
    .insert(aboutMe)
    .values({ userId: input.userId, questionId: input.questionId, answer })
    .onConflictDoUpdate({
      target: [aboutMe.userId, aboutMe.questionId],
      set: { answer, updatedAt: new Date() },
    });
}
