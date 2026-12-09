import { and, desc, eq, gt, ne } from "drizzle-orm";
import type { Route } from "next";
import type { Db } from "@/db/types";
import { memories } from "@/db/schema";
import { BUZZ_PATTERNS, buzzesSince } from "@/lib/buzz";
import { lowerFirst, mesarioEs, nextCelebration, weekStart } from "@/lib/dates";
import { getPartnerMood } from "@/lib/mood";
import { getPlansView } from "@/lib/plans";
import { getQuestionView } from "@/lib/question";

/**
 * Bandeja de notificaciones (el logo de Inicio con el número encima).
 * VISTA PREVIA: no hay una tabla de notificaciones; la lista se arma leyendo lo que ya existe
 * (zumbidos, recuerdos, pregunta, ánimo, planes y mesiversario) de los últimos 7 días, y lo
 * leído se guarda solo en este navegador. Pendiente para Royer: una tabla de notificaciones
 * por persona, con «leída», que también dispare el aviso push.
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
  const [buzzes, mems, question, mood, plans] = await Promise.all([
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
  ]);

  const out: Aviso[] = [];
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
  return out;
}
