import { and, count, desc, eq, gte } from "drizzle-orm";
import type { Db } from "@/db/types";
import { coachMessages } from "@/db/schema";

export const MAX_COACH_INPUT = 1000;
export const COACH_MESSAGES_PER_DAY = 30;
const HISTORY = 12;

/** Línea de ayuda que aparece en toda la sección Modo yo (la define la pantalla de diseño). */
export const HELPLINE = "Línea 113, opción 5 (MINSA), gratuita";

/**
 * Frases que indican riesgo para la propia vida. Si aparece una, NO se llama al modelo:
 * se responde siempre con el mismo mensaje fijo y la línea de ayuda. Es una lista simple y a
 * propósito amplia (prefiere avisar de más que de menos); conviene que un profesional la revise.
 * Se compara sin tildes y sin mayúsculas.
 */
const RISK = [
  /\bsuicid/,
  /\bquita(r|rme|rse|rte)\s+(me\s+|se\s+)?la\s+vida\b/,
  /\bacabar\s+con\s+(mi\s+vida|todo|mi\s+existencia)\b/,
  /\bterminar\s+con\s+(mi\s+vida|todo)\b/,
  /\bno\s+quiero\s+(seguir\s+)?(vivir|existir|estar\s+vivo|estar\s+viva)\b/,
  /\b(quiero|quisiera|queria|desearia)\s+(morir|morirme|desaparecer|no\s+existir|no\s+despertar)\b/,
  /\bojala\s+(me\s+)?(muriera|muera|muriese)\b/,
  /\bmatar(me|se)\b/,
  /\bme\s+(voy\s+a|quiero|podria|puedo)\s+matar\b/,
  /\bhacerme\s+dano\b/,
  /\blastimarme\b/,
  /\bautolesion/,
  /\bcortarme\b(?!\s+(el\s+)?(pelo|cabello|flequillo|las\s+unas|la\s+barba))/,
  /\bcortarme\s+las\s+venas\b/,
  /\b(mejor|ojala)\s+(estaria|estuviera)\s+muert[oa]\b/,
  /\bya\s+no\s+vale\s+la\s+pena\s+(vivir|seguir)\b/,
  /\bno\s+vale\s+la\s+pena\s+seguir\b/,
  /\bnadie\s+me\s+va\s+a\s+extranar\s+si\s+me\s+voy\b/,
];

const plain = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const detectRisk = (text: string) => {
  const t = plain(text);
  return RISK.some((re) => re.test(t));
};

export const CRISIS_REPLY =
  `Lamento que estés sintiendo tanto dolor. No tienes que pasar por esto sola o solo. ` +
  `Por favor habla ahora con alguien que pueda acompañarte: ${HELPLINE}. ` +
  `Si estás en peligro, busca a una persona cercana o llama a emergencias de tu zona.`;

export const COACH_SYSTEM_PROMPT = [
  "Eres el coach de Love uu, una app para parejas en Latinoamérica. Hablas con una persona que acaba de terminar una relación.",
  "Responde siempre en español neutro y cercano, con calidez, en 2 a 4 oraciones.",
  "Escucha primero. Valida lo que siente y, si ayuda, propone UNA acción pequeña y concreta para hoy (respirar, caminar, escribir en el diario, hablar con un amigo).",
  "No eres terapeuta: no diagnostiques, no des consejos médicos ni prescribas nada, y dilo si te lo piden.",
  "No animes a volver con la ex pareja ni a contactarla, ni opines sobre quién tuvo la culpa.",
  `Si la persona menciona hacerse daño o no querer vivir, responde solo con apoyo y recomienda la ${HELPLINE}.`,
  "No pidas datos personales. No inventes estudios ni cifras.",
].join(" ");

export type CoachResult =
  | { ok: true; reply: string; crisis: boolean }
  | { ok: false; reason: "empty" | "limit" | "unavailable" };

export const coachEnabled = () => Boolean(process.env.OPENAI_API_KEY);

export async function coachHistory(db: Db, userId: string, limit = 50) {
  const rows = await db
    .select({ id: coachMessages.id, role: coachMessages.role, body: coachMessages.body })
    .from(coachMessages)
    .where(eq(coachMessages.userId, userId))
    .orderBy(desc(coachMessages.createdAt))
    .limit(limit);
  return rows.reverse();
}

export async function clearCoachHistory(db: Db, userId: string) {
  await db.delete(coachMessages).where(eq(coachMessages.userId, userId));
}

/** Guarda la pregunta y la respuesta con marcas distintas: así la conversación nunca sale al revés. */
async function saveExchange(db: Db, userId: string, question: string, answer: string, at: Date) {
  await db.insert(coachMessages).values([
    { userId, role: "user", body: question, createdAt: at },
    { userId, role: "assistant", body: answer, createdAt: new Date(at.getTime() + 1) },
  ]);
}

/** Pregunta al coach. El llamador debe haber comprobado antes que la pareja tiene Plus. */
export async function askCoach(
  db: Db,
  input: { userId: string; text: string; now?: Date; fetchFn?: typeof fetch },
): Promise<CoachResult> {
  const text = input.text.trim().slice(0, MAX_COACH_INPUT);
  if (!text) return { ok: false, reason: "empty" };
  const now = input.now ?? new Date();

  const dayStart = new Date(now.getTime() - 24 * 3_600_000);
  const [today] = await db
    .select({ n: count() })
    .from(coachMessages)
    .where(
      and(
        eq(coachMessages.userId, input.userId),
        eq(coachMessages.role, "user"),
        gte(coachMessages.createdAt, dayStart),
      ),
    );
  if ((today?.n ?? 0) >= COACH_MESSAGES_PER_DAY) return { ok: false, reason: "limit" };

  // Riesgo: respuesta fija, sin modelo. Se guarda igual para que la persona vea la conversación.
  if (detectRisk(text)) {
    await saveExchange(db, input.userId, text, CRISIS_REPLY, new Date());
    return { ok: true, reply: CRISIS_REPLY, crisis: true };
  }

  const key = process.env.OPENAI_API_KEY;
  if (!key) return { ok: false, reason: "unavailable" };

  const past = await db
    .select({ role: coachMessages.role, body: coachMessages.body })
    .from(coachMessages)
    .where(eq(coachMessages.userId, input.userId))
    .orderBy(desc(coachMessages.createdAt))
    .limit(HISTORY);
  const messages = [
    { role: "system", content: COACH_SYSTEM_PROMPT },
    ...past.reverse().map((m) => ({ role: m.role, content: m.body })),
    { role: "user", content: text },
  ];

  let reply: string;
  try {
    const res = await (input.fetchFn ?? fetch)(
      process.env.COACH_API_URL || "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: process.env.COACH_MODEL || "gpt-4o-mini",
          messages,
          max_tokens: 300,
          temperature: 0.7,
        }),
        signal: AbortSignal.timeout(20_000),
      },
    );
    if (!res.ok) return { ok: false, reason: "unavailable" };
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    reply = (data.choices?.[0]?.message?.content ?? "").trim();
  } catch {
    return { ok: false, reason: "unavailable" };
  }
  if (!reply) return { ok: false, reason: "unavailable" };
  reply = reply.slice(0, 1500);

  // Si el modelo responde algo sobre riesgo por su cuenta, igual se añade la línea de ayuda.
  if (detectRisk(reply) && !reply.includes("113")) reply += `\n\n${HELPLINE}.`;

  await saveExchange(db, input.userId, text, reply, new Date());
  return { ok: true, reply, crisis: false };
}
