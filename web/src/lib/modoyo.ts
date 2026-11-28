import { and, desc, eq, gte } from "drizzle-orm";
import type { Db } from "@/db/types";
import { breakupCheckins, journalEntries } from "@/db/schema";
import { addDays, daysBetween, todayLima } from "@/lib/dates";
import type { Mood } from "@/lib/mood";

export const MODO_YO_DAYS = 30;
export const MAX_ENTRY = 4000;

/**
 * Textos de las fases. OJO: deben ser revisados por un psicólogo antes del lanzamiento
 * (así lo dice la pantalla de Fases y está anotado en PLAN.md).
 */
export const PHASES = [
  {
    n: 1,
    name: "Protesta",
    from: 1,
    to: 7,
    summary: "Extrañar y querer volver es normal. Puede sentirse como una abstinencia.",
    reading: {
      title: "Extrañar y querer volver es normal",
      minutes: 3,
      paragraphs: [
        "En los primeros días el cuerpo reacciona como si le faltara algo que necesita: revisar su perfil, releer los mensajes, imaginar que escribe. No es debilidad. Es una reacción muy común y va bajando.",
        "Hoy no tienes que decidir nada grande. Tu único trabajo es cuidarte: comer algo, tomar agua, dormir lo que puedas.",
        "Si te dan ganas de escribirle, espera diez minutos antes de hacerlo. Muchas veces la urgencia baja sola.",
      ],
      tip: "Prueba el ejercicio de respiración 4·7·8 en la pestaña Coach.",
    },
  },
  {
    n: 2,
    name: "Tristeza",
    from: 8,
    to: 14,
    summary: "Bajón y cansancio. Mejora poco a poco, aunque no en línea recta.",
    reading: {
      title: "Los días malos también pasan",
      minutes: 3,
      paragraphs: [
        "Después de la urgencia suele llegar el cansancio. Hay días mejores y días peores, y está bien que no avance en línea recta.",
        "Moverte un poco ayuda más de lo que parece: una caminata corta, estirarte, salir a que te dé el aire.",
        "Habla con alguien de confianza. No hace falta que te den una solución; a veces basta con que te escuchen.",
      ],
      tip: "Escribe en tu diario aunque sean dos líneas.",
    },
  },
  {
    n: 3,
    name: "¿Quién soy sin ti?",
    from: 15,
    to: 22,
    summary: "Reconstruir tus gustos, amigos y planes propios.",
    reading: {
      title: "Volver a lo tuyo",
      minutes: 3,
      paragraphs: [
        "En una relación a veces dejamos de lado cosas que nos gustaban. Esta semana puede ser una oportunidad para recuperarlas.",
        "Piensa en algo que hacías antes de estar en pareja, o que siempre quisiste probar, y elige una cosa pequeña para esta semana.",
        "Retomar a tus amigos y tus rutinas no es olvidar lo vivido. Es volver a sentirte entera o entero.",
      ],
      tip: "Haz el ejercicio «Tres planes solo para ti» en la pestaña Coach.",
    },
  },
  {
    n: 4,
    name: "Crecimiento",
    from: 23,
    to: 30,
    summary: "Lo que aprendiste y qué quieres para lo que viene.",
    reading: {
      title: "Lo que te llevas",
      minutes: 3,
      paragraphs: [
        "Mirar atrás ya no duele igual. Puedes empezar a ver lo que aprendiste de esta relación: qué te hizo bien, qué necesitas y qué no quieres repetir.",
        "No hace falta tener todo resuelto. Basta con tener un poco más claro qué quieres para lo que viene.",
        "Cuando termine esta etapa, tu diario seguirá siendo tuyo. Puedes volver a leerlo cuando quieras.",
      ],
      tip: "Escribe en tu diario tres cosas que aprendiste.",
    },
  },
] as const;

export type Phase = (typeof PHASES)[number];

/** Día de Modo yo (1 = el día del cierre), en calendario de Lima. */
export function modoYoDay(startedAt: Date, now: Date = new Date()): number {
  return daysBetween(todayLima(startedAt), todayLima(now)) + 1;
}

export function phaseOf(day: number): Phase {
  const d = Math.min(Math.max(day, 1), MODO_YO_DAYS);
  return PHASES.find((p) => d >= p.from && d <= p.to) ?? PHASES[3];
}

/** Días que faltan para que termine la cápsula (la pantalla dice "24 días para decidir"). */
export function capsuleDaysLeft(day: number): number {
  return Math.max(0, MODO_YO_DAYS - day);
}

/* ───────────── Check-in diario ───────────── */

export async function saveCheckin(db: Db, input: { userId: string; day: string; mood: Mood }) {
  await db
    .insert(breakupCheckins)
    .values(input)
    .onConflictDoUpdate({
      target: [breakupCheckins.userId, breakupCheckins.day],
      set: { mood: input.mood },
    });
}

export async function getCheckin(db: Db, userId: string, day: string): Promise<Mood | null> {
  const [row] = await db
    .select({ mood: breakupCheckins.mood })
    .from(breakupCheckins)
    .where(and(eq(breakupCheckins.userId, userId), eq(breakupCheckins.day, day)))
    .limit(1);
  return row?.mood ?? null;
}

export const HARD_DAYS_FOR_SUPPORT = 5;

/**
 * ¿Lleva varios días seguidos mal? Si en cada uno de los últimos 5 días (contando hoy) marcó
 * "Mal" o "Bajón", la pantalla recuerda la línea de ayuda.
 */
export async function needsSupport(db: Db, userId: string, today: string): Promise<boolean> {
  const since = addDays(today, -(HARD_DAYS_FOR_SUPPORT - 1));
  const rows = await db
    .select({ day: breakupCheckins.day, mood: breakupCheckins.mood })
    .from(breakupCheckins)
    .where(and(eq(breakupCheckins.userId, userId), gte(breakupCheckins.day, since)));
  const hard = new Set(
    rows.filter((r) => r.mood === "mal" || r.mood === "bajon").map((r) => r.day),
  );
  for (let i = 0; i < HARD_DAYS_FOR_SUPPORT; i++) if (!hard.has(addDays(today, -i))) return false;
  return true;
}

/* ───────────── Diario privado ───────────── */

export async function addJournalEntry(
  db: Db,
  input: { userId: string; dayNumber: number; mood: Mood | null; body: string },
): Promise<boolean> {
  const body = input.body.trim().slice(0, MAX_ENTRY);
  if (!body) return false;
  await db.insert(journalEntries).values({
    userId: input.userId,
    dayNumber: Math.min(Math.max(input.dayNumber, 1), 999),
    mood: input.mood,
    body,
  });
  return true;
}

export async function listJournal(db: Db, userId: string, limit = 100) {
  return db
    .select({
      id: journalEntries.id,
      dayNumber: journalEntries.dayNumber,
      mood: journalEntries.mood,
      body: journalEntries.body,
      createdAt: journalEntries.createdAt,
    })
    .from(journalEntries)
    .where(eq(journalEntries.userId, userId))
    .orderBy(desc(journalEntries.createdAt))
    .limit(limit);
}

/** Solo borra entradas de la propia persona. */
export async function deleteJournalEntry(db: Db, userId: string, id: string): Promise<boolean> {
  const res = await db
    .delete(journalEntries)
    .where(and(eq(journalEntries.id, id), eq(journalEntries.userId, userId)))
    .returning({ id: journalEntries.id });
  return res.length > 0;
}
