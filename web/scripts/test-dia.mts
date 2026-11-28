/** Pruebas de la sección 2 (pregunta, racha, ánimo, coincidencias, chat, ajustes). Uso: npm test */
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";
import {
  acceptRules,
  createCouple,
  createPet,
  getFlowState,
  joinCouple,
  updateProfile,
  upsertGoogleUser,
} from "../src/lib/couple";
import { addDays, longDateEs, weekStart } from "../src/lib/dates";
import {
  addStreakDay,
  answerQuestion,
  currentStreak,
  ensureTodayQuestion,
  getQuestionView,
  reactToPartner,
} from "../src/lib/question";
import { getMyMood, getPartnerMood, saveMood } from "../src/lib/mood";
import {
  CARDS_PER_WEEK,
  answerPlan,
  getPlansView,
  resetMyPlans,
  weekCards,
} from "../src/lib/plans";
import { listChat, sendMessage } from "../src/lib/chat";
import { sendBuzz } from "../src/lib/buzz";
import { getSettings, hourLabel, settingsPatch, updateSettings } from "../src/lib/settings";
import { testDb } from "./testdb.mjs";

const db = await testDb();

async function makeCouple(a: string, b: string) {
  const mk = async (n: string) => {
    const id = await upsertGoogleUser(db, { googleId: "g-" + n, email: null, name: n });
    await updateProfile(db, id, { name: n, birthDate: "2003-01-01" });
    return id;
  };
  const x = await mk(a);
  const y = await mk(b);
  const coupleId = await createCouple(db, x, "2025-01-01");
  await acceptRules(db, x, coupleId);
  const code = (await getFlowState(db, x))!.couple!.inviteCode;
  assert.equal((await joinCouple(db, y, code)).ok, true);
  await createPet(db, coupleId, "dog", "Pancho");
  return { x, y, coupleId };
}
const pet = async (coupleId: string) =>
  (await db.select().from(schema.pets).where(eq(schema.pets.coupleId, coupleId)))[0];

/* ───────────── Fechas ───────────── */
assert.equal(addDays("2026-02-28", 1), "2026-03-01");
assert.equal(addDays("2026-03-01", -1), "2026-02-28");
assert.equal(weekStart("2026-11-27"), "2026-11-23", "jueves -> lunes");
assert.equal(weekStart("2026-11-23"), "2026-11-23", "lunes -> lunes");
assert.equal(weekStart("2026-11-29"), "2026-11-23", "domingo -> lunes anterior");
assert.equal(longDateEs("2026-11-27"), "Viernes 27 de noviembre");

/* ───────────── Pregunta del día y revelación ───────────── */
const { x: luis, y: ana, coupleId } = await makeCouple("Luis", "Ana");
const d1 = "2026-11-20";
const q1 = await ensureTodayQuestion(db, coupleId, d1);
assert.equal((await ensureTodayQuestion(db, coupleId, d1)).id, q1.id, "misma pregunta en el día");
assert.equal(q1.text, "¿Qué canción te recuerda a mí?", "empieza por la primera");

let v = await getQuestionView(db, { coupleId, userId: luis, partnerId: ana, today: d1 });
assert.equal(v.mine, null);
assert.equal(v.partnerAnswered, false);

assert.deepEqual(await answerQuestion(db, { coupleId, userId: ana, today: d1, body: "  " }), {
  ok: false,
  reason: "empty",
});
assert.deepEqual(await answerQuestion(db, { coupleId, userId: ana, today: d1, body: "Contigo" }), {
  ok: true,
  bothAnswered: false,
});
v = await getQuestionView(db, { coupleId, userId: luis, partnerId: ana, today: d1 });
assert.equal(v.partnerAnswered, true, "Luis sabe que Ana respondió");
assert.equal(v.partner, null, "pero no ve su respuesta antes de responder");

assert.deepEqual(
  await answerQuestion(db, { coupleId, userId: luis, today: d1, body: "La del micro" }),
  { ok: true, bothAnswered: true },
);
v = await getQuestionView(db, { coupleId, userId: luis, partnerId: ana, today: d1 });
assert.equal(v.partner?.body, "Contigo", "al responder se revela");
assert.equal(v.mine?.body, "La del micro");
assert.deepEqual(
  await answerQuestion(db, { coupleId, userId: luis, today: d1, body: "otra" }),
  { ok: false, reason: "already" },
  "no se cambia una respuesta ya revelada",
);

// reacción y comentario
assert.equal(
  await reactToPartner(db, { coupleId, userId: luis, partnerId: ana, today: d1, reaction: "❤️" }),
  true,
);
assert.equal(
  await reactToPartner(db, {
    coupleId,
    userId: luis,
    partnerId: ana,
    today: d1,
    comment: " jaja ",
  }),
  true,
);
v = await getQuestionView(db, { coupleId, userId: ana, partnerId: luis, today: d1 });
assert.equal(v.mine?.reaction, "❤️", "Ana ve la reacción a su respuesta");
assert.equal(v.mine?.comment, "jaja");

/* ───────────── Racha y nivel ───────────── */
let p = await pet(coupleId);
assert.equal(p.streakDays, 1);
assert.equal(p.totalDays, 1);
assert.equal(p.level, 1);
await addStreakDay(db, coupleId, d1); // mismo día: no suma
assert.equal((await pet(coupleId)).totalDays, 1, "idempotente en el día");

// 6 días seguidos más -> racha 7, nivel 2
for (let i = 1; i <= 6; i++) {
  const day = addDays(d1, i);
  await answerQuestion(db, { coupleId, userId: luis, today: day, body: "a" });
  await answerQuestion(db, { coupleId, userId: ana, today: day, body: "b" });
}
p = await pet(coupleId);
assert.equal(p.streakDays, 7);
assert.equal(p.level, 2, "nivel 2 a los 7 días");
const d7 = addDays(d1, 6);
assert.equal(currentStreak(p, d7), 7);
assert.equal(currentStreak(p, addDays(d7, 1)), 7, "al día siguiente aún no se corta");
assert.equal(currentStreak(p, addDays(d7, 2)), 0, "si pasa un día sin responder, se corta");

// saltan un día: la racha vuelve a 1, el nivel no baja
const d9 = addDays(d7, 2);
await answerQuestion(db, { coupleId, userId: luis, today: d9, body: "a" });
await answerQuestion(db, { coupleId, userId: ana, today: d9, body: "b" });
p = await pet(coupleId);
assert.equal(p.streakDays, 1);
assert.equal(p.totalDays, 8);
assert.equal(p.level, 2);

// las preguntas no se repiten
const used = await db
  .select({ q: schema.coupleQuestions.questionId })
  .from(schema.coupleQuestions)
  .where(eq(schema.coupleQuestions.coupleId, coupleId));
assert.equal(new Set(used.map((u) => u.q)).size, used.length, "sin repetidas");

// carrera: los dos responden a la vez, la racha suma una sola vez
const d10 = addDays(d9, 1);
await Promise.all([
  answerQuestion(db, { coupleId, userId: luis, today: d10, body: "a" }),
  answerQuestion(db, { coupleId, userId: ana, today: d10, body: "b" }),
]);
p = await pet(coupleId);
assert.equal(p.totalDays, 9, "una sola vez aunque respondan a la vez");

/* ───────────── Ánimo y cuidados ───────────── */
await saveMood(db, { userId: ana, day: d1, needsCare: true }); // cuidados sin elegir ánimo
assert.deepEqual(await getPartnerMood(db, ana, d1), { mood: null, needsCare: true });
await saveMood(db, { userId: ana, day: d1, mood: "bajon", note: "secreto" });
assert.deepEqual(await getPartnerMood(db, ana, d1), { mood: "Bajón", needsCare: true });
assert.equal((await getMyMood(db, ana, d1))?.privateNote, "secreto");
assert.equal(
  JSON.stringify(await getPartnerMood(db, ana, d1)).includes("secreto"),
  false,
  "la nota privada nunca llega a la pareja",
);
await updateSettings(db, ana, { shareMood: false });
assert.deepEqual(await getPartnerMood(db, ana, d1), { mood: null, needsCare: true });
await updateSettings(db, ana, { shareCareMode: false });
assert.deepEqual(await getPartnerMood(db, ana, d1), { mood: null, needsCare: false });
assert.deepEqual(
  await getPartnerMood(db, luis, d1),
  { mood: null, needsCare: false },
  "sin registro",
);

/* ───────────── Coincidencias ───────────── */
const week = weekStart(d1);
const cards = await weekCards(db, coupleId, week);
assert.equal(cards.length, CARDS_PER_WEEK);
assert.deepEqual(
  (await weekCards(db, coupleId, week)).map((c) => c.id),
  cards.map((c) => c.id),
  "mismos planes durante la semana",
);
assert.notDeepEqual(
  (await weekCards(db, coupleId, addDays(week, 7))).map((c) => c.id),
  cards.map((c) => c.id),
  "cambian la semana siguiente",
);
const [c0, c1, c2, c3, c4] = cards;
// Luis: sí a 0, 1, 2. Ana: sí a 1, 2, 3.
for (const [c, yes] of [
  [c0, true],
  [c1, true],
  [c2, true],
  [c3, false],
  [c4, false],
] as const) {
  assert.equal(await answerPlan(db, { coupleId, userId: luis, week, planCardId: c.id, yes }), true);
}
let pv = await getPlansView(db, { coupleId, userId: luis, partnerId: ana, week });
assert.equal(pv.partnerDone, false);
assert.deepEqual(pv.matches, [], "sin respuestas de Ana no hay coincidencias");
for (const [c, yes] of [
  [c0, false],
  [c1, true],
  [c2, true],
  [c3, true],
  [c4, false],
] as const) {
  await answerPlan(db, { coupleId, userId: ana, week, planCardId: c.id, yes });
}
pv = await getPlansView(db, { coupleId, userId: luis, partnerId: ana, week });
assert.equal(pv.partnerDone, true);
assert.deepEqual(pv.matches, [c1.text, c2.text]);
assert.equal(JSON.stringify(pv).includes('"yes"'), false);
// la vista de Ana tampoco expone los "no" de Luis
const av = await getPlansView(db, { coupleId, userId: ana, partnerId: luis, week });
assert.deepEqual(Object.keys(av.mine).length, 5);
assert.deepEqual(av.matches, [c1.text, c2.text]);
// plan que no es de esta semana
const otro = (await db.select().from(schema.planCards)).find(
  (c) => !cards.some((x) => x.id === c.id),
)!;
assert.equal(
  await answerPlan(db, { coupleId, userId: luis, week, planCardId: otro.id, yes: true }),
  false,
);
// responder de nuevo
await resetMyPlans(db, { coupleId, userId: luis, week });
pv = await getPlansView(db, { coupleId, userId: luis, partnerId: ana, week });
assert.equal(Object.keys(pv.mine).length, 0);
assert.deepEqual(pv.matches, []);

/* ───────────── Chat ───────────── */
assert.equal(await sendMessage(db, { coupleId, senderId: luis, body: "   " }), null);
const m1 = await sendMessage(db, { coupleId, senderId: luis, body: "hola 💛" });
assert.equal(m1?.mine, true);
await new Promise((r) => setTimeout(r, 5));
await updateSettings(db, ana, { receiveBuzz: true, dndStart: "00:00", dndEnd: "00:00" });
await updateSettings(db, luis, { dndStart: "00:00", dndEnd: "00:00" });
assert.equal((await sendBuzz(db, { coupleId, senderId: ana, pattern: "doble" })).ok, true);
await new Promise((r) => setTimeout(r, 5));
await sendMessage(db, { coupleId, senderId: ana, body: "hola!" });
const chatLuis = await listChat(db, { coupleId, userId: luis });
assert.deepEqual(
  chatLuis.map((c) => [c.kind, c.mine]),
  [
    ["text", true],
    ["buzz", false],
    ["text", false],
  ],
  "mensajes y zumbidos en orden",
);
const after = new Date(chatLuis[1].at);
assert.equal((await listChat(db, { coupleId, userId: luis, after })).length, 1, "solo los nuevos");
// otra pareja no ve este chat
const otra = await makeCouple("Pepe", "Rosa");
assert.equal((await listChat(db, { coupleId: otra.coupleId, userId: otra.x })).length, 0);

/* ───────────── Ajustes ───────────── */
assert.equal(settingsPatch.safeParse({ dndStart: "25:00" }).success, false);
assert.equal(settingsPatch.safeParse({ hacker: true }).success, false, "campos desconocidos no");
assert.equal(settingsPatch.safeParse({ receiveBuzz: false, questionTime: "21:00" }).success, true);
await updateSettings(db, luis, { questionTime: "21:00", receiveBuzz: false });
const st = await getSettings(db, luis);
assert.equal(st.questionTime.slice(0, 5), "21:00");
assert.equal(st.receiveBuzz, false);
assert.equal(hourLabel("23:00:00"), "11 p. m.");
assert.equal(hourLabel("07:30"), "7:30 a. m.");
assert.equal(hourLabel("00:00"), "12 a. m.");
assert.equal(hourLabel("12:00"), "12 p. m.");

console.log("OK: pruebas de la sección 2");

// horas iguales en cualquier entorno (sin espacios especiales del formato regional)
import { dayMonthEs, fullDateEs, timeLima } from "../src/lib/dates";
assert.equal(timeLima("2026-11-28T19:44:00Z"), "2:44 p. m.");
assert.equal(timeLima("2026-11-28T05:05:00Z"), "12:05 a. m.");
assert.equal(dayMonthEs("2026-11-27"), "27 de noviembre");
assert.equal(fullDateEs("2027-11-28"), "28 de noviembre de 2027");
console.log("OK: formato de horas");
