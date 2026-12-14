import { and, desc, eq, gt, inArray, lt, ne } from "drizzle-orm";
import type { Route } from "next";
import type { Db } from "@/db/types";
import { memories, notificationReads } from "@/db/schema";
import { BUZZ_PATTERNS, buzzesSince } from "@/lib/buzz";
import { dayMonthEs, lowerFirst, mesarioEs, nextCelebration, weekStart } from "@/lib/dates";
import { getPartnerMood } from "@/lib/mood";
import { getPlansView } from "@/lib/plans";
import { getQuestionView } from "@/lib/question";
import { getProposals } from "@/lib/proposals";

/**
 * Bandeja de notificaciones (el logo de Inicio con el número encima). La lista se arma leyendo
 * lo que ya existe (zumbidos, recuerdos, pregunta, ánimo, planes, propuestas y mesario) de los
 * últimos 7 días; qué leyó cada persona se guarda en notification_reads. Los push de cada cosa
 * se mandan donde pasa (zumbido, chat, propuestas, recordatorios…), no desde aquí.
 */
export type Aviso = {
  id: string;
  emoji: string;
  /** Nombre que va en negrita al inicio (la pareja), si corresponde. */
  who?: string;
  text: string;
  /** Momento exacto (ISO) o, si no se sabe la hora, solo el día "YYYY-MM-DD". */
  at: string;
  href: Route;
  /** Si esta persona ya la leyó (de notification_reads). */
  read?: boolean;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export async function getAvisos(
  db: Db,
  input: {
    coupleId: string;
    userId: string;
    partnerId: string;
    partner: string;
    startedOn: string | null;
    today: string;
  },
): Promise<Aviso[]> {
  const { coupleId, userId, partnerId, partner, today } = input;
  const since = new Date(Date.now() - 7 * DAY_MS);
  const [buzzes, mems, question, mood, plans, proposals] = await Promise.all([
    buzzesSince(db, coupleId, userId, since),
    db
      .select({ id: memories.id, title: memories.title, at: memories.createdAt })
      .from(memories)
      .where(
        and(
          eq(memories.coupleId, coupleId),
          eq(memories.kind, "photo"),
          ne(memories.authorId, userId),
          gt(memories.createdAt, since),
        ),
      )
      .orderBy(desc(memories.createdAt))
      .limit(10),
    getQuestionView(db, { coupleId, userId, partnerId, today }),
    getPartnerMood(db, partnerId, today),
    getPlansView(db, { coupleId, userId, partnerId, week: weekStart(today) }),
    getProposals(db, coupleId, userId),
  ]);

  const out: Aviso[] = [];
  const fecha = proposals.theirs.started_on;
  if (fecha) {
    out.push({
      id: `fecha-${fecha.value}`,
      emoji: "🗓",
      who: partner,
      text: `dice que empezaron el ${dayMonthEs(fecha.value)}. ¿Cuál es la correcta?`,
      at: fecha.at,
      href: "/inicio",
    });
  }
  const nombre = proposals.theirs.pet_name;
  if (nombre) {
    out.push({
      id: `nombre-${nombre.value}`,
      emoji: "🐾",
      who: partner,
      text: `sugiere otro nombre para su mascota: «${nombre.value}»`,
      at: nombre.at,
      href: "/inicio",
    });
  }
  if (question.partnerAnswered && !question.mine) {
    out.push({
      id: `pregunta-${today}`,
      emoji: "💬",
      who: partner,
      text: "respondió la pregunta de hoy. Te toca 💕",
      at: today,
      href: "/pregunta",
    });
  }
  if (mood.needsCare) {
    out.push({
      id: `cuidados-${today}`,
      emoji: "💗",
      who: partner,
      text: "necesita cuidados hoy",
      at: today,
      href: "/pareja",
    });
  }
  for (const b of buzzes) {
    out.push({
      id: `zumbido-${b.id}`,
      emoji: "📳",
      who: partner,
      text: `te envió «${BUZZ_PATTERNS[b.pattern].name}»`,
      at: new Date(b.at).toISOString(),
      href: "/zumbido",
    });
  }
  for (const m of mems) {
    out.push({
      id: `recuerdo-${m.id}`,
      emoji: "📸",
      who: partner,
      text: `subió un recuerdo: «${m.title}»`,
      at: new Date(m.at).toISOString(),
      href: `/recuerdos/${m.id}` as Route,
    });
  }
  if (plans.partnerDone && plans.matches.length) {
    const n = plans.matches.length;
    out.push({
      id: `planes-${weekStart(today)}-${n}`,
      emoji: "🎉",
      text: `Coincidieron en ${n} ${n === 1 ? "plan" : "planes"} esta semana`,
      at: today,
      href: "/planes",
    });
  }
  if (input.startedOn) {
    const c = nextCelebration(input.startedOn, today);
    if (c.days <= 3) {
      out.push({
        id: `mes-${c.months}`,
        emoji: "📅",
        text:
          c.days === 0
            ? `¡Hoy es su ${lowerFirst(mesarioEs(c.months))}!`
            : `Su ${lowerFirst(mesarioEs(c.months))} es en ${c.days} ${c.days === 1 ? "día" : "días"}`,
        at: today,
        href: "/fechas",
      });
    }
  }
  // Cuáles ya leyó esta persona.
  if (out.length) {
    const read = await db
      .select({ id: notificationReads.avisoId })
      .from(notificationReads)
      .where(
        and(
          eq(notificationReads.userId, userId),
          inArray(
            notificationReads.avisoId,
            out.map((a) => a.id),
          ),
        ),
      );
    const ids = new Set(read.map((r) => r.id));
    for (const a of out) a.read = ids.has(a.id);
  }
  return out;
}

export const MAX_AVISO_ID = 200;
export const MAX_MARK_AT_ONCE = 200;

/** Marca como leídas. Ids desconocidos no hacen daño: solo afectan a la propia persona. */
export async function markAvisosRead(db: Db, userId: string, ids: string[]): Promise<number> {
  const clean = [...new Set(ids)].filter(
    (id) => typeof id === "string" && id.length > 0 && id.length <= MAX_AVISO_ID,
  );
  if (!clean.length) return 0;
  const res = await db
    .insert(notificationReads)
    .values(clean.slice(0, MAX_MARK_AT_ONCE).map((avisoId) => ({ userId, avisoId })))
    .onConflictDoNothing()
    .returning({ id: notificationReads.avisoId });
  return res.length;
}

/** Borra lo leído hace más de 30 días: la bandeja solo muestra la última semana. */
export async function purgeOldAvisoReads(db: Db, now: Date = new Date()): Promise<number> {
  const res = await db
    .delete(notificationReads)
    .where(lt(notificationReads.readAt, new Date(now.getTime() - 30 * DAY_MS)))
    .returning({ id: notificationReads.avisoId });
  return res.length;
}
