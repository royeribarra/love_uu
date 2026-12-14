"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { sendMessage, sendPhotoMessage, type ChatItem } from "@/lib/chat";
import { todayLima, weekStart } from "@/lib/dates";
import {
  MAX_NOTE,
  MAX_TITLE,
  createMemory,
  deleteMemory,
  saveChatPhotoToMemory,
} from "@/lib/memories";
import { MOOD_IDS, claimCareNotification, saveMood } from "@/lib/mood";
import { saveDateReminderPrefs } from "@/lib/date-reminders";
import { PREGUNTA_IDS, saveAboutMe } from "@/lib/conoceme";
import { FEATURE_IDS, requestFeature } from "@/lib/proximamente";
import { MAX_FEEDBACK, sendFeedback, type SendFeedbackResult } from "@/lib/feedback";
import { MAX_AVISO_ID, MAX_MARK_AT_ONCE, markAvisosRead } from "@/lib/avisos";
import { saveLoveLanguage, setLoveLanguageShare, type LenguajeResult } from "@/lib/lenguaje";
import { MAX_PHOTOS_PER_MEMORY } from "@/lib/photos";
import { getStorage } from "@/lib/storage";
import { answerPlan, getPlansView, resetMyPlans } from "@/lib/plans";
import {
  markPlanDone,
  schedulePlan,
  spinPlans,
  type ScheduleResult,
  type SpinResult,
} from "@/lib/couple-plans";
import { doCare, type CareResult } from "@/lib/petcare";
import { REACTIONS, answerQuestion, reactToPartner, type AnswerResult } from "@/lib/question";
import { removeSubscription, saveSubscription, sendToPartner, sendToUser } from "@/lib/push";
import {
  answerProposal,
  cancelProposal,
  propose,
  type AnswerProposalResult,
  type ProposeResult,
} from "@/lib/proposals";
import { requireAccount, requireReady, requireSpace } from "@/lib/session";
import { firstName } from "@/lib/ui";
import { settingsPatch, updateSettings, type SettingsPatch } from "@/lib/settings";

/** Pareja activa de quien llama. Todo se calcula en el servidor: el cliente nunca manda ids. */
async function ctx() {
  const state = await requireReady();
  if (state.couple?.status !== "active" || !state.partner) throw new Error("Sin espacio activo");
  return {
    db: await getDb(),
    coupleId: state.couple.id,
    userId: state.user.id,
    partnerId: state.partner.id,
    today: todayLima(),
  };
}

async function myName() {
  const state = await requireReady();
  return firstName(state.user.name, "Tu pareja");
}

/* ───────────── Pregunta del día ───────────── */

export async function answerQuestionAction(body: string): Promise<AnswerResult> {
  const c = await ctx();
  const res = await answerQuestion(c.db, { ...c, body: String(body ?? "") });
  revalidatePath("/pregunta");
  if (res.ok) {
    const me = await myName();
    after(() =>
      sendToPartner(
        c.db,
        c.coupleId,
        c.userId,
        res.bothAnswered
          ? {
              title: "Love uu",
              body: `${me} y tú ya respondieron 💛 Mira su respuesta`,
              url: "/pregunta",
              tag: "pregunta",
              quiet: true,
            }
          : {
              title: "Love uu",
              body: `${me} ya respondió la pregunta de hoy. Es tu turno 💛`,
              url: "/pregunta",
              tag: "pregunta",
              quiet: true,
            },
      ),
    );
  }
  return res;
}

export async function reactAction(reaction: string | null): Promise<boolean> {
  const parsed = z.enum(REACTIONS).nullable().safeParse(reaction);
  if (!parsed.success) return false;
  const c = await ctx();
  return reactToPartner(c.db, { ...c, reaction: parsed.data });
}

export async function commentAction(comment: string): Promise<boolean> {
  const c = await ctx();
  return reactToPartner(c.db, { ...c, comment: String(comment ?? "") });
}

/* ───────────── Ánimo ───────────── */

const moodPatch = z
  .object({
    mood: z.enum(MOOD_IDS).nullable(),
    note: z.string().max(500),
    needsCare: z.boolean(),
  })
  .partial()
  .strict();

export async function saveMoodAction(patch: z.infer<typeof moodPatch>): Promise<boolean> {
  const parsed = moodPatch.safeParse(patch);
  if (!parsed.success) return false;
  const state = await requireSpace();
  const db = await getDb();
  const day = todayLima();
  await saveMood(db, { userId: state.user.id, day, ...parsed.data });
  // Al activar «Necesito cuidados», la pareja recibe un aviso (una vez al día, si se comparte).
  const couple = state.couple;
  if (parsed.data.needsCare === true && couple?.status === "active" && state.partner) {
    if (await claimCareNotification(db, state.user.id, day)) {
      const me = firstName(state.user.name, "Tu pareja");
      after(() =>
        sendToPartner(db, couple.id, state.user.id, {
          title: me,
          body: `${me} necesita cuidados hoy 💗`,
          url: "/inicio",
          tag: "cuidados",
          skipIfVisible: true,
          quiet: true, // respeta su No molestar
        }),
      );
    }
  }
  return true;
}

/* ───────────── Coincidencias ───────────── */

export async function answerPlanAction(planCardId: string, yes: boolean): Promise<boolean> {
  if (!z.uuid().safeParse(planCardId).success || typeof yes !== "boolean") return false;
  const c = await ctx();
  return answerPlan(c.db, { ...c, week: weekStart(c.today), planCardId, yes });
}

export async function resetPlansAction(): Promise<void> {
  const c = await ctx();
  await resetMyPlans(c.db, { ...c, week: weekStart(c.today) });
}

/* ───────────── Chat ───────────── */

export async function sendMessageAction(body: string): Promise<ChatItem | null> {
  const c = await ctx();
  const saved = await sendMessage(c.db, {
    coupleId: c.coupleId,
    senderId: c.userId,
    body: String(body ?? ""),
  });
  if (saved) {
    const me = await myName();
    // El aviso no incluye el texto: en la pantalla bloqueada la conversación sigue privada.
    after(() =>
      sendToPartner(c.db, c.coupleId, c.userId, {
        title: me,
        body: "Te escribió en Love uu",
        url: "/chat",
        tag: "chat",
        quiet: true,
        skipIfVisible: true,
      }),
    );
  }
  return saved;
}

/* ───────────── Ajustes ───────────── */

export async function updateSettingsAction(patch: SettingsPatch): Promise<boolean> {
  const parsed = settingsPatch.safeParse(patch);
  if (!parsed.success) return false;
  const state = await requireAccount();
  await updateSettings(await getDb(), state.user.id, parsed.data);
  return true;
}

/* ───────────── Avisos en el celular (push) ───────────── */

const subscriptionSchema = z.object({
  endpoint: z.url().max(2048).startsWith("https://"),
  keys: z.object({ p256dh: z.string().min(10).max(256), auth: z.string().min(10).max(128) }),
});

export async function subscribePushAction(sub: unknown, userAgent?: string): Promise<boolean> {
  const parsed = subscriptionSchema.safeParse(sub);
  if (!parsed.success) return false;
  const state = await requireAccount();
  await saveSubscription(await getDb(), state.user.id, {
    ...parsed.data,
    userAgent: typeof userAgent === "string" ? userAgent.slice(0, 200) : null,
  });
  return true;
}

export async function unsubscribePushAction(endpoint: string): Promise<boolean> {
  if (typeof endpoint !== "string" || endpoint.length > 2048) return false;
  const state = await requireAccount();
  await removeSubscription(await getDb(), state.user.id, endpoint);
  return true;
}

/* ───────────── Recuerdos y fotos ───────────── */

const memorySchema = z.object({
  title: z.string().trim().min(1).max(MAX_TITLE),
  note: z.string().trim().max(MAX_NOTE).optional(),
  occurredOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  photoIds: z.array(z.uuid()).min(1).max(MAX_PHOTOS_PER_MEMORY),
});

export async function createMemoryAction(
  input: z.input<typeof memorySchema>,
): Promise<{ ok: true; id: string } | { ok: false; reason: string }> {
  const parsed = memorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const c = await ctx();
  const res = await createMemory(c.db, {
    coupleId: c.coupleId,
    authorId: c.userId,
    ...parsed.data,
  });
  if (res.ok) revalidatePath("/recuerdos");
  return res;
}

export async function deleteMemoryAction(id: string): Promise<boolean> {
  if (!z.uuid().safeParse(id).success) return false;
  const c = await ctx();
  const ok = await deleteMemory(c.db, getStorage(), { coupleId: c.coupleId, userId: c.userId, id });
  if (ok) revalidatePath("/recuerdos");
  return ok;
}

export async function sendPhotoMessageAction(photoId: string, caption?: string) {
  if (!z.uuid().safeParse(photoId).success) return null;
  const c = await ctx();
  const saved = await sendPhotoMessage(c.db, {
    coupleId: c.coupleId,
    senderId: c.userId,
    photoId,
    caption: typeof caption === "string" ? caption : undefined,
  });
  if (saved) {
    const me = await myName();
    after(() =>
      sendToPartner(c.db, c.coupleId, c.userId, {
        title: me,
        body: "Te envió una foto",
        url: "/chat",
        tag: "chat",
        quiet: true,
        skipIfVisible: true,
      }),
    );
  }
  return saved;
}

export async function saveChatPhotoAction(messageId: string): Promise<string | null> {
  if (!z.uuid().safeParse(messageId).success) return null;
  const c = await ctx();
  const res = await saveChatPhotoToMemory(c.db, {
    coupleId: c.coupleId,
    userId: c.userId,
    messageId,
  });
  if (!res.ok) return null;
  revalidatePath("/recuerdos");
  return res.id;
}

/* ───────────── Cuidados de la mascota ───────────── */

export async function petCareAction(kind: string): Promise<CareResult | null> {
  const parsed = z.enum(["feed", "play", "bath"]).safeParse(kind);
  if (!parsed.success) return null;
  // También mientras se espera a la pareja: la mascota ya existe y es del espacio.
  const state = await requireSpace();
  if (!state.couple || !state.pet) return null;
  return doCare(await getDb(), {
    coupleId: state.couple.id,
    userId: state.user.id,
    kind: parsed.data,
    today: todayLima(),
  });
}

/* ───────────── Propuestas: fecha de inicio y nombre de la mascota ───────────── */

const proposalKind = z.enum(["started_on", "pet_name"]);
const PROPOSAL_TEXT = {
  started_on: "propone otra fecha de inicio. ¿Cuál es la correcta?",
  pet_name: "sugiere otro nombre para su mascota",
} as const;

export async function proposeAction(kind: string, value: string): Promise<ProposeResult | null> {
  const k = proposalKind.safeParse(kind);
  if (!k.success || typeof value !== "string" || value.length > 40) return null;
  const c = await ctx();
  const res = await propose(c.db, { ...c, kind: k.data, value });
  if (res.ok) {
    const me = await myName();
    after(() =>
      sendToPartner(c.db, c.coupleId, c.userId, {
        title: me,
        body: `${me} ${PROPOSAL_TEXT[k.data]}`,
        url: "/inicio",
        tag: `propuesta-${k.data}`,
        quiet: true,
      }),
    );
  }
  revalidatePath("/inicio");
  return res;
}

export async function cancelProposalAction(kind: string): Promise<boolean> {
  const k = proposalKind.safeParse(kind);
  if (!k.success) return false;
  const c = await ctx();
  await cancelProposal(c.db, { ...c, kind: k.data });
  revalidatePath("/inicio");
  return true;
}

export async function answerProposalAction(
  kind: string,
  accept: boolean,
  seen: string,
): Promise<AnswerProposalResult | null> {
  const k = proposalKind.safeParse(kind);
  if (!k.success || typeof accept !== "boolean" || typeof seen !== "string") return null;
  const c = await ctx();
  const res = await answerProposal(c.db, { ...c, kind: k.data, accept, seen });
  if (res.ok) {
    const me = await myName();
    const what = k.data === "pet_name" ? `el nombre «${res.value}»` : "la fecha que propusiste";
    after(() =>
      sendToUser(c.db, res.proposerId, {
        title: me,
        body: res.accepted ? `${me} aceptó ${what} 💕` : `${me} prefirió mantener lo que estaba`,
        url: "/inicio",
        tag: `propuesta-${k.data}`,
        quiet: true,
      }),
    );
  }
  revalidatePath("/inicio");
  return res;
}

/* ───────────── Nuestros planes: agendar, cumplidos y ruleta ───────────── */

/** Pareja activa y sus planes en común de esta semana (solo sobre esos se puede actuar). */
async function planCtx() {
  const c = await ctx();
  const view = await getPlansView(c.db, { ...c, week: weekStart(c.today) });
  return { ...c, matchIds: view.matchCards.map((m) => m.id) };
}

export async function schedulePlanAction(
  planCardId: string,
  date: string,
  time: string,
): Promise<ScheduleResult | null> {
  if (!z.uuid().safeParse(planCardId).success) return null;
  if (typeof date !== "string" || typeof time !== "string") return null;
  const c = await planCtx();
  const res = await schedulePlan(c.db, { ...c, planCardId, date, time });
  revalidatePath("/planes");
  return res;
}

export async function markPlanDoneAction(planCardId: string): Promise<boolean> {
  if (!z.uuid().safeParse(planCardId).success) return false;
  const c = await planCtx();
  const ok = await markPlanDone(c.db, { ...c, planCardId });
  revalidatePath("/planes");
  return ok;
}

export async function spinPlansAction(): Promise<SpinResult | null> {
  const c = await planCtx();
  const res = await spinPlans(c.db, c);
  revalidatePath("/planes");
  return res;
}

/* ───────────── Recordatorios de Nuestras fechas ───────────── */

export async function saveDateRemindersAction(
  fiveDays: boolean,
  oneDay: boolean,
): Promise<boolean> {
  if (typeof fiveDays !== "boolean" || typeof oneDay !== "boolean") return false;
  const c = await ctx();
  await saveDateReminderPrefs(c.db, { coupleId: c.coupleId, userId: c.userId, fiveDays, oneDay });
  revalidatePath("/fechas");
  return true;
}

/* ───────────── Conóceme ───────────── */

export async function saveAboutMeAction(questionId: string, answer: string): Promise<boolean> {
  const q = z.enum(PREGUNTA_IDS).safeParse(questionId);
  if (!q.success || typeof answer !== "string" || answer.length > 500) return false;
  const state = await requireAccount(); // es de la persona: también sin pareja o en Modo yo
  await saveAboutMe(await getDb(), { userId: state.user.id, questionId: q.data, answer });
  revalidatePath("/pareja");
  return true;
}

/* ───────────── Lenguaje del amor ───────────── */

export async function saveLoveLanguageAction(picks: unknown): Promise<LenguajeResult | null> {
  const state = await requireAccount();
  const res = await saveLoveLanguage(await getDb(), { userId: state.user.id, picks });
  revalidatePath("/pareja");
  return res;
}

export async function setLoveLanguageShareAction(share: boolean): Promise<boolean> {
  if (typeof share !== "boolean") return false;
  const state = await requireAccount();
  const ok = await setLoveLanguageShare(await getDb(), { userId: state.user.id, share });
  revalidatePath("/pareja");
  return ok;
}

/* ───────────── «Avísame cuando salga» ───────────── */

export async function requestFeatureAction(featureId: string): Promise<boolean> {
  const f = z.enum(FEATURE_IDS).safeParse(featureId);
  if (!f.success) return false;
  const state = await requireAccount(); // también en Modo yo (coach con IA)
  await requestFeature(await getDb(), { userId: state.user.id, featureId: f.data });
  return true;
}

/* ───────────── «Ayúdanos a mejorar» ───────────── */

export async function sendFeedbackAction(body: string): Promise<SendFeedbackResult | null> {
  if (typeof body !== "string" || body.length > MAX_FEEDBACK * 2) return null;
  const state = await requireAccount();
  return sendFeedback(await getDb(), { userId: state.user.id, body });
}

/* ───────────── Notificaciones leídas ───────────── */

export async function markAvisosReadAction(ids: string[]): Promise<boolean> {
  const parsed = z.array(z.string().min(1).max(MAX_AVISO_ID)).max(MAX_MARK_AT_ONCE).safeParse(ids);
  if (!parsed.success) return false;
  const state = await requireAccount();
  await markAvisosRead(await getDb(), state.user.id, parsed.data);
  return true;
}

/* ───────────── Sexo (Ajustes): decide si se muestra el registro de ciclo ───────────── */

export async function setSexAction(sex: string): Promise<boolean> {
  const parsed = z.enum(["mujer", "hombre", "nd"]).safeParse(sex);
  if (!parsed.success) return false;
  const state = await requireAccount();
  await (await getDb()).update(users).set({ sex: parsed.data }).where(eq(users.id, state.user.id));
  revalidatePath("/ajustes");
  revalidatePath("/animo");
  return true;
}
