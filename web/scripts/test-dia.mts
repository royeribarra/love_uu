/** Pruebas de la sección 2 (pregunta, racha, ánimo, coincidencias, chat, ajustes). Uso: npm test */
import assert from "node:assert/strict";
import { eq, ne } from "drizzle-orm";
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

/* ───────────── Cuidados de la mascota (compartidos) ───────────── */
{
  const { doCare, getCareView } = await import("../src/lib/petcare");
  const c = await makeCouple("Tomas", "Lucia");
  const d = "2026-12-08";
  let r = await doCare(db, { coupleId: c.coupleId, userId: c.x, kind: "feed", today: d });
  assert.equal(r.ok, true);
  r = await doCare(db, { coupleId: c.coupleId, userId: c.y, kind: "feed", today: d });
  assert.equal(r.ok, true, "la pareja da la segunda comida");
  r = await doCare(db, { coupleId: c.coupleId, userId: c.x, kind: "feed", today: d });
  assert.equal(r.ok, false, "solo 2 comidas al día por pareja");
  const v = await getCareView(db, c.coupleId, d);
  assert.deepEqual(
    v.feeds.map((f) => f.name),
    ["Tomas", "Lucia"],
    "los dos ven quién dio cada comida",
  );
  assert.equal(
    (await doCare(db, { coupleId: c.coupleId, userId: c.y, kind: "play", today: d })).ok,
    true,
  );
  assert.equal(
    (await doCare(db, { coupleId: c.coupleId, userId: c.x, kind: "play", today: d })).ok,
    false,
  );
  assert.equal((await getCareView(db, c.coupleId, d)).play?.name, "Lucia");
  // al día siguiente se vuelve a comer y jugar
  const d2 = addDays(d, 1);
  assert.equal((await getCareView(db, c.coupleId, d2)).feeds.length, 0);
  assert.equal(
    (await doCare(db, { coupleId: c.coupleId, userId: c.x, kind: "play", today: d2 })).ok,
    true,
  );
  // baño: 1 cada 7 días
  assert.equal(
    (await doCare(db, { coupleId: c.coupleId, userId: c.x, kind: "bath", today: d })).ok,
    true,
  );
  assert.equal(
    (await doCare(db, { coupleId: c.coupleId, userId: c.y, kind: "bath", today: addDays(d, 6) }))
      .ok,
    false,
  );
  assert.equal(
    (await getCareView(db, c.coupleId, addDays(d, 6))).bath?.day,
    d,
    "el baño vale 7 días",
  );
  assert.equal((await getCareView(db, c.coupleId, addDays(d, 7))).bath, null);
  assert.equal(
    (await doCare(db, { coupleId: c.coupleId, userId: c.y, kind: "bath", today: addDays(d, 7) }))
      .ok,
    true,
  );
  // otra pareja no ve estos cuidados
  assert.equal((await getCareView(db, otra.coupleId, d)).feeds.length, 0);
  console.log("OK: cuidados de la mascota");
}

/* ───────────── Propuestas: fecha de inicio y nombre de la mascota ───────────── */
{
  const { answerProposal, cancelProposal, getProposals, propose } =
    await import("../src/lib/proposals");
  const c = await makeCouple("Nico", "Vale");
  const today = "2026-12-08";
  const startedOn = async () =>
    (await db.select().from(schema.couples).where(eq(schema.couples.id, c.coupleId)))[0].startedOn;
  const petName = async () =>
    (await db.select().from(schema.pets).where(eq(schema.pets.coupleId, c.coupleId)))[0].name;
  const before = await startedOn();

  // validaciones
  const p = (userId: string, kind: "started_on" | "pet_name", value: string) =>
    propose(db, { coupleId: c.coupleId, userId, kind, value, today });
  assert.deepEqual(
    await p(c.x, "started_on", "2027-01-01"),
    { ok: false, reason: "invalid" },
    "no en el futuro",
  );
  assert.deepEqual(
    await p(c.x, "started_on", "1990-01-01"),
    { ok: false, reason: "invalid" },
    "no antes de nacer",
  );
  assert.deepEqual(await p(c.x, "started_on", "hola"), { ok: false, reason: "invalid" });
  assert.deepEqual(await p(c.x, "started_on", before!), { ok: false, reason: "same" });
  assert.deepEqual(await p(c.x, "pet_name", "   "), { ok: false, reason: "invalid" });

  // Nico propone; Vale lo ve; proponer otra vez reemplaza
  assert.equal((await p(c.x, "started_on", "2025-03-20")).ok, true);
  assert.equal((await p(c.x, "started_on", "2025-03-21")).ok, true);
  let vale = await getProposals(db, c.coupleId, c.y);
  assert.equal(vale.theirs.started_on?.value, "2025-03-21", "la pareja ve la última propuesta");
  assert.equal((await getProposals(db, c.coupleId, c.x)).mine.started_on, "2025-03-21");
  // No se puede aceptar la propia propuesta
  assert.deepEqual(
    await answerProposal(db, {
      coupleId: c.coupleId,
      userId: c.x,
      kind: "started_on",
      accept: true,
      seen: "2025-03-21",
    }),
    { ok: false, reason: "none" },
  );
  // Vale vio otra fecha (Nico cambió): no se aplica
  assert.deepEqual(
    await answerProposal(db, {
      coupleId: c.coupleId,
      userId: c.y,
      kind: "started_on",
      accept: true,
      seen: "2025-03-20",
    }),
    { ok: false, reason: "changed" },
  );
  assert.equal(await startedOn(), before);
  // Vale acepta lo que ve: cambia para los dos y se cierran las propuestas de ese tipo
  await p(c.y, "started_on", "2025-03-22"); // Vale también tenía una
  const ok = await answerProposal(db, {
    coupleId: c.coupleId,
    userId: c.y,
    kind: "started_on",
    accept: true,
    seen: "2025-03-21",
  });
  assert.equal(ok.ok && ok.accepted && ok.proposerId === c.x, true);
  assert.equal(await startedOn(), "2025-03-21");
  vale = await getProposals(db, c.coupleId, c.y);
  assert.equal(vale.mine.started_on, undefined, "la de Vale también se cerró");
  assert.equal(vale.theirs.started_on, undefined);

  // Nombre: Vale sugiere, Nico rechaza (no cambia); luego sugiere otro y Nico acepta
  assert.equal((await p(c.y, "pet_name", "  Rocky  ")).ok, true);
  assert.equal(
    (await getProposals(db, c.coupleId, c.x)).theirs.pet_name?.value,
    "Rocky",
    "se limpia",
  );
  await answerProposal(db, {
    coupleId: c.coupleId,
    userId: c.x,
    kind: "pet_name",
    accept: false,
    seen: "Rocky",
  });
  assert.equal(await petName(), "Pancho");
  assert.equal((await getProposals(db, c.coupleId, c.x)).theirs.pet_name, undefined);
  await p(c.y, "pet_name", "Toby");
  await answerProposal(db, {
    coupleId: c.coupleId,
    userId: c.x,
    kind: "pet_name",
    accept: true,
    seen: "Toby",
  });
  assert.equal(await petName(), "Toby");
  // cancelar la propia
  await p(c.x, "pet_name", "Max");
  await cancelProposal(db, { coupleId: c.coupleId, userId: c.x, kind: "pet_name" });
  assert.equal((await getProposals(db, c.coupleId, c.y)).theirs.pet_name, undefined);
  // otra pareja no ve nada
  await p(c.x, "pet_name", "Max");
  assert.deepEqual(await getProposals(db, otra.coupleId, otra.x), { mine: {}, theirs: {} });
  console.log("OK: propuestas de fecha y nombre");
}

/* ───────────── Nuestros planes: agendar, cumplidos y ruleta ───────────── */
{
  const { MAX_SPINS, getPlanState, markPlanDone, schedulePlan, spinPlans } =
    await import("../src/lib/couple-plans");
  const c = await makeCouple("Iker", "Mara");
  const today = "2026-12-08";
  const week = weekStart(today);
  const cards = await weekCards(db, c.coupleId, week);
  // Coinciden en los 2 primeros; en el tercero solo Iker dijo sí
  for (const [i, card] of cards.entries()) {
    await answerPlan(db, {
      coupleId: c.coupleId,
      userId: c.x,
      week,
      planCardId: card.id,
      yes: i < 3,
    });
    await answerPlan(db, {
      coupleId: c.coupleId,
      userId: c.y,
      week,
      planCardId: card.id,
      yes: i < 2,
    });
  }
  const view = await getPlansView(db, { coupleId: c.coupleId, userId: c.x, partnerId: c.y, week });
  const matchIds = view.matchCards.map((m) => m.id);
  assert.deepEqual(matchIds, [cards[0].id, cards[1].id]);
  assert.deepEqual(view.matches, [cards[0].text, cards[1].text]);
  const base = { coupleId: c.coupleId, matchIds, today };

  // Agendar
  assert.deepEqual(
    await schedulePlan(db, {
      ...base,
      userId: c.x,
      planCardId: cards[2].id,
      date: "2026-12-12",
      time: "19:00",
    }),
    { ok: false, reason: "plan" },
    "solo planes en común",
  );
  for (const [date, time] of [
    ["2026-12-07", "19:00"], // ayer
    ["2028-01-01", "19:00"], // más de un año
    ["2026-12-12", "25:00"],
    ["12/12/2026", "19:00"],
  ]) {
    assert.deepEqual(
      await schedulePlan(db, { ...base, userId: c.x, planCardId: cards[0].id, date, time }),
      { ok: false, reason: "date" },
      `${date} ${time} no vale`,
    );
  }
  assert.deepEqual(
    await schedulePlan(db, {
      ...base,
      userId: c.x,
      planCardId: cards[0].id,
      date: "2026-12-12",
      time: "19:30",
    }),
    { ok: true },
  );
  let st = await getPlanState(db, c.coupleId, today);
  assert.deepEqual(st.agenda[cards[0].id], { date: "2026-12-12", time: "19:30" }, "hora de Lima");
  const [row] = await db
    .select()
    .from(schema.couplePlans)
    .where(eq(schema.couplePlans.coupleId, c.coupleId));
  assert.equal(
    row.scheduledAt?.toISOString(),
    "2026-12-13T00:30:00.000Z",
    "19:30 de Lima = 00:30 UTC",
  );
  // Mara lo cambia: lo ven los dos
  await schedulePlan(db, {
    ...base,
    userId: c.y,
    planCardId: cards[0].id,
    date: "2026-12-13",
    time: "10:00",
  });
  assert.deepEqual((await getPlanState(db, c.coupleId, today)).agenda[cards[0].id], {
    date: "2026-12-13",
    time: "10:00",
  });

  // Cumplidos
  assert.equal(await markPlanDone(db, { ...base, userId: c.y, planCardId: cards[2].id }), false);
  assert.equal(await markPlanDone(db, { ...base, userId: c.y, planCardId: cards[1].id }), true);
  assert.equal(
    await markPlanDone(db, { ...base, userId: c.x, planCardId: cards[1].id }),
    true,
    "repetir no falla",
  );
  st = await getPlanState(db, c.coupleId, today);
  assert.deepEqual(st.done, [cards[1].id]);
  const [done] = await db
    .select()
    .from(schema.couplePlans)
    .where(eq(schema.couplePlans.planCardId, cards[1].id));
  assert.equal(done.doneBy, c.y, "se queda quien lo marcó primero");
  assert.ok(st.agenda[cards[0].id], "marcar otro plan no borra lo agendado");

  // Ruleta: 3 intentos por pareja y día (no por persona), nunca repite el anterior si hay más de uno
  const picks: string[] = [];
  for (let i = 0; i < MAX_SPINS; i++) {
    const r = await spinPlans(db, { ...base, random: () => 0 });
    assert.equal(r.ok, true);
    if (r.ok) {
      assert.equal(r.n, i + 1);
      assert.ok(matchIds.includes(r.pick));
      if (picks.length) assert.notEqual(r.pick, picks[picks.length - 1], "no repite el anterior");
      picks.push(r.pick);
    }
  }
  const over = await spinPlans(db, base);
  assert.equal(over.ok, false);
  assert.equal(!over.ok && over.reason, "no-spins");
  assert.equal(over.n, MAX_SPINS);
  assert.equal(over.pick, picks[picks.length - 1], "se mantiene el último plan que salió");
  st = await getPlanState(db, c.coupleId, today);
  assert.deepEqual(st.spins, { n: 3, pick: picks[2] });
  // al día siguiente hay 3 intentos nuevos
  assert.deepEqual((await getPlanState(db, c.coupleId, addDays(today, 1))).spins, {
    n: 0,
    pick: null,
  });
  assert.equal((await spinPlans(db, { ...base, today: addDays(today, 1) })).ok, true);
  // sin planes en común no gira
  const r0 = await spinPlans(db, { ...base, matchIds: [] });
  assert.equal(!r0.ok && r0.reason, "no-plans");
  // otra pareja no ve nada de esto
  const other = await getPlanState(db, otra.coupleId, today);
  assert.deepEqual(other, { agenda: {}, done: [], spins: { n: 0, pick: null } });
  console.log("OK: nuestros planes (agendar, cumplidos y ruleta)");
}

/* ───────────── Recordatorios de planes y agenda en Nuestras fechas ───────────── */
{
  const { listScheduledPlans, markPlanDone, runPlanReminders, schedulePlan } =
    await import("../src/lib/couple-plans");
  const c = await makeCouple("Gael", "Sami");
  const today = "2026-12-08";
  const week = weekStart(today);
  const cards = await weekCards(db, c.coupleId, week);
  for (const card of cards) {
    await answerPlan(db, {
      coupleId: c.coupleId,
      userId: c.x,
      week,
      planCardId: card.id,
      yes: true,
    });
    await answerPlan(db, {
      coupleId: c.coupleId,
      userId: c.y,
      week,
      planCardId: card.id,
      yes: true,
    });
  }
  const matchIds = cards.map((k) => k.id);
  const sched = (i: number, date: string, time: string) =>
    schedulePlan(db, {
      coupleId: c.coupleId,
      userId: c.x,
      planCardId: cards[i].id,
      matchIds,
      date,
      time,
      today,
    });
  type Sent = { userId: string; body: string; url: string; tag: string };
  let sent: Sent[] = [];
  const send = async (userId: string, p: { body: string; url: string; tag: string }) => {
    sent.push({ userId, ...p });
    return 1;
  };
  const run = async (iso: string) => {
    sent = [];
    return runPlanReminders(db, send, new Date(iso));
  };

  // Los planes de las parejas de otras pruebas no deben entrar en las cuentas de esta.
  await db
    .update(schema.couplePlans)
    .set({ doneAt: new Date() })
    .where(ne(schema.couplePlans.coupleId, c.coupleId));
  // Plan 0: jueves 10 a las 20:00 de Lima (= 11 a la 01:00 UTC)
  await sched(0, "2026-12-10", "20:00");
  assert.deepEqual(
    await run("2026-12-09T12:00:00Z"),
    { day: 0, hours: 0, sent: 0 },
    "37 h antes: nada",
  );
  let r = await run("2026-12-10T02:00:00Z"); // 23 h antes (Lima 9 de dic, 21:00)
  assert.equal(r.day, 1);
  assert.deepEqual(sent.map((s) => s.userId).sort(), [c.x, c.y].sort(), "a los dos");
  assert.equal(sent[0].body, `Mañana tienen «${cards[0].text}» a las 20:00 💞`);
  assert.equal(sent[0].url, "/planes");
  assert.deepEqual(
    await run("2026-12-10T03:00:00Z"),
    { day: 0, hours: 0, sent: 0 },
    "no se repite",
  );
  r = await run("2026-12-10T23:30:00Z"); // 1 h 30 antes
  assert.deepEqual(r, { day: 0, hours: 1, sent: 2 });
  assert.equal(sent[0].body, `En 2 horas: «${cards[0].text}» a las 20:00 💞`);
  assert.deepEqual(await run("2026-12-10T23:45:00Z"), { day: 0, hours: 0, sent: 0 });
  assert.deepEqual(await run("2026-12-11T02:00:00Z"), { day: 0, hours: 0, sent: 0 }, "ya pasó");

  // Reagendar vuelve a activar los recordatorios
  await sched(0, "2026-12-12", "20:00");
  r = await run("2026-12-12T15:00:00Z"); // Lima 12 de dic, 10:00: el plan es hoy en la noche
  assert.equal(r.day, 1);
  assert.equal(
    sent[0].body,
    `Hoy tienen «${cards[0].text}» a las 20:00 💞`,
    "dice Hoy si es el mismo día",
  );

  // Agendado a menos de 2 horas: solo llega el de 2 horas, no el de "mañana"
  await sched(1, "2026-12-14", "20:00");
  r = await run("2026-12-15T00:00:00Z"); // 1 h antes
  assert.deepEqual(r, { day: 0, hours: 1, sent: 2 });
  assert.deepEqual(
    await run("2026-12-15T00:10:00Z"),
    { day: 0, hours: 0, sent: 0 },
    "y el de mañana ya no",
  );

  // Un plan cumplido no se recuerda
  await sched(2, "2026-12-20", "12:00");
  await markPlanDone(db, { coupleId: c.coupleId, userId: c.y, planCardId: cards[2].id, matchIds });
  assert.equal((await run("2026-12-19T18:00:00Z")).day, 0);

  // Agenda para Nuestras fechas: desde hoy, sin cumplidos, ordenada, con la hora de Lima
  await sched(3, "2026-12-09", "09:05");
  const list = await listScheduledPlans(db, c.coupleId, "2026-12-09");
  assert.deepEqual(
    list.map((p) => [p.text, p.date, p.time]),
    [
      [cards[3].text, "2026-12-09", "09:05"],
      [cards[0].text, "2026-12-12", "20:00"],
      [cards[1].text, "2026-12-14", "20:00"],
    ],
  );
  assert.equal(
    (await listScheduledPlans(db, c.coupleId, "2026-12-13")).length,
    1,
    "lo pasado no sale",
  );
  assert.equal((await listScheduledPlans(db, otra.coupleId, "2026-12-09")).length, 0);

  // Espacio cerrado: no hay recordatorios
  await sched(4, "2026-12-25", "20:00");
  await db
    .update(schema.couples)
    .set({ status: "capsule" })
    .where(eq(schema.couples.id, c.coupleId));
  assert.equal((await run("2026-12-25T10:00:00Z")).day, 0);
  console.log("OK: recordatorios de planes y agenda en fechas");
}

/* ───────────── Recordatorios de Nuestras fechas (5 días y 1 día antes) ───────────── */
{
  const { getDateReminderPrefs, runDateReminders, saveDateReminderPrefs } =
    await import("../src/lib/date-reminders");
  const c = await makeCouple("Leo", "Vera");
  await db
    .update(schema.couples)
    .set({ startedOn: "2026-07-17" })
    .where(eq(schema.couples.id, c.coupleId));
  await updateProfile(db, c.x, { name: "Leo", birthDate: "2003-06-01" });
  await updateProfile(db, c.y, { name: "Vera", birthDate: "2003-12-13" });
  for (const [i, u] of [c.x, c.y].entries()) {
    await db.insert(schema.pushSubscriptions).values({
      userId: u,
      endpoint: `https://push.example/fechas-${i}`,
      p256dh: "p".repeat(20),
      auth: "a".repeat(16),
    });
  }
  let sent: { userId: string; body: string; url: string }[] = [];
  const send = async (userId: string, p: { body: string; url: string }) => {
    sent.push({ userId, body: p.body, url: p.url });
    return 1;
  };
  const run = async (iso: string) => {
    sent = [];
    return runDateReminders(db, send, new Date(iso));
  };
  const to = (u: string) =>
    sent
      .filter((s) => s.userId === u)
      .map((s) => s.body)
      .sort();

  assert.deepEqual(
    await getDateReminderPrefs(db, c.coupleId),
    { fiveDays: true, oneDay: true },
    "activados por defecto",
  );
  // De madrugada no se manda nada (Lima 03:00)
  assert.deepEqual(await run("2026-12-12T08:00:00Z"), { checked: 0, sent: 0 });
  // 12 de dic, 10:00 de Lima: quinto mesario en 5 días (17) y cumpleaños de Vera mañana (13)
  let r = await run("2026-12-12T15:00:00Z");
  assert.equal(r.sent, 3);
  assert.deepEqual(to(c.x), [
    "En 5 días (el 17 de diciembre): quinto mesario 💞",
    "Mañana es el cumpleaños de Vera 🎂",
  ]);
  assert.deepEqual(
    to(c.y),
    ["En 5 días (el 17 de diciembre): quinto mesario 💞"],
    "a Vera no se le avisa su propio cumpleaños",
  );
  assert.equal(sent[0].url, "/fechas");
  assert.equal((await run("2026-12-12T20:00:00Z")).sent, 0, "no se repite en el día");

  // Apagar "5 días antes" (lo cambia Vera, vale para los dos); el de 1 día sigue
  await saveDateReminderPrefs(db, {
    coupleId: c.coupleId,
    userId: c.y,
    fiveDays: false,
    oneDay: true,
  });
  await updateProfile(db, c.x, { name: "Leo", birthDate: "2003-12-21" }); // cumpleaños en 5 días el 16
  // No molestar de Vera de 9:00 a 11:00: le llega más tarde
  await db
    .update(schema.userSettings)
    .set({ dndStart: "09:00", dndEnd: "11:00" })
    .where(eq(schema.userSettings.userId, c.y));
  r = await run("2026-12-16T15:00:00Z"); // 16 de dic, 10:00 de Lima
  assert.deepEqual(
    to(c.x),
    ["Mañana: quinto mesario 💞"],
    "sin el de 5 días del cumpleaños de Leo",
  );
  assert.deepEqual(to(c.y), [], "Vera está en No molestar");
  r = await run("2026-12-16T17:00:00Z"); // 12:00 de Lima
  assert.deepEqual(to(c.y), ["Mañana: quinto mesario 💞"], "le llega después de No molestar");
  assert.deepEqual(to(c.x), [], "a Leo no se le repite");

  // Primer aniversario (17 de julio de 2027) un día antes
  await db
    .update(schema.userSettings)
    .set({ dndStart: "23:00", dndEnd: "07:00" })
    .where(eq(schema.userSettings.userId, c.y));
  r = await run("2027-07-16T15:00:00Z");
  assert.deepEqual(to(c.x), ["Mañana: primer aniversario 🥂"]);
  // Después del primer año no hay mesarios
  r = await run("2027-08-16T15:00:00Z");
  assert.deepEqual(sent, []);

  // Espacio cerrado: nada
  await db
    .update(schema.couples)
    .set({ status: "capsule" })
    .where(eq(schema.couples.id, c.coupleId));
  assert.deepEqual(await run("2028-07-16T15:00:00Z"), { checked: 0, sent: 0 });
  console.log("OK: recordatorios de Nuestras fechas");
}

/* ───────────── «Necesito cuidados»: aviso a la pareja ───────────── */
{
  const { claimCareNotification } = await import("../src/lib/mood");
  const c = await makeCouple("Olga", "Pau");
  const d = "2026-12-11";
  assert.equal(await claimCareNotification(db, c.x, d), false, "sin registro del día: nada");
  await saveMood(db, { userId: c.x, day: d, mood: "bajon" });
  assert.equal(await claimCareNotification(db, c.x, d), false, "sin «necesito cuidados»: nada");
  await saveMood(db, { userId: c.x, day: d, needsCare: true });
  assert.equal(await claimCareNotification(db, c.x, d), true, "al activarlo: se avisa");
  assert.equal(await claimCareNotification(db, c.x, d), false, "una sola vez");
  await saveMood(db, { userId: c.x, day: d, needsCare: false });
  await saveMood(db, { userId: c.x, day: d, needsCare: true });
  assert.equal(
    await claimCareNotification(db, c.x, d),
    false,
    "apagar y prender no avisa otra vez",
  );
  // Al día siguiente sí
  await saveMood(db, { userId: c.x, day: addDays(d, 1), needsCare: true });
  assert.equal(await claimCareNotification(db, c.x, addDays(d, 1)), true);
  // Si no comparte el modo cuidados, no se avisa
  await updateSettings(db, c.y, { shareCareMode: false });
  await saveMood(db, { userId: c.y, day: d, needsCare: true });
  assert.equal(await claimCareNotification(db, c.y, d), false, "no lo comparte: no se avisa");
  console.log("OK: aviso de «necesito cuidados»");
}

/* ───────────── Notificaciones leídas (por persona, en la cuenta) ───────────── */
{
  const { getAvisos, markAvisosRead, purgeOldAvisoReads } = await import("../src/lib/avisos");
  const { todayLima } = await import("../src/lib/dates");
  const c = await makeCouple("Rita", "Saul");
  const today = todayLima();
  await sendBuzz(db, { coupleId: c.coupleId, senderId: c.y, pattern: "toque" });
  await saveMood(db, { userId: c.y, day: today, needsCare: true });
  const avisos = (userId: string, partnerId: string) =>
    getAvisos(db, {
      coupleId: c.coupleId,
      userId,
      partnerId,
      partner: "x",
      startedOn: null,
      today,
    });
  let list = await avisos(c.x, c.y);
  assert.ok(list.length >= 2, "zumbido y cuidados");
  assert.ok(
    list.every((a) => a.read === false),
    "todo sin leer al inicio",
  );
  const buzzId = list.find((a) => a.id.startsWith("zumbido-"))!.id;
  assert.equal(await markAvisosRead(db, c.x, [buzzId, buzzId]), 1, "repetidos cuentan una vez");
  list = await avisos(c.x, c.y);
  assert.equal(list.find((a) => a.id === buzzId)?.read, true, "queda leído en la cuenta");
  assert.equal(
    list.find((a) => a.id.startsWith("cuidados-"))?.read,
    false,
    "el resto sigue sin leer",
  );
  // Marcar todo
  await markAvisosRead(
    db,
    c.x,
    list.map((a) => a.id),
  );
  assert.ok(
    (await avisos(c.x, c.y)).every((a) => a.read),
    "todo leído",
  );
  assert.equal(await markAvisosRead(db, c.x, []), 0);
  assert.equal(
    await markAvisosRead(db, c.x, ["x".repeat(300)]),
    0,
    "ids demasiado largos se ignoran",
  );
  // Lo leído por una persona no cuenta para la otra
  await sendBuzz(db, { coupleId: c.coupleId, senderId: c.x, pattern: "doble" });
  assert.ok((await avisos(c.y, c.x)).some((a) => !a.read));
  // Limpieza: se borra lo leído hace más de 30 días
  const n = await purgeOldAvisoReads(db, new Date(Date.now() + 31 * 24 * 3_600_000));
  assert.ok(n >= 2);
  assert.ok(
    (await avisos(c.x, c.y)).some((a) => !a.read),
    "tras limpiar, vuelve a ser no leído",
  );
  console.log("OK: notificaciones leídas");
}
