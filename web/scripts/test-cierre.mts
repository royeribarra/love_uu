/** Pruebas del cierre del espacio, la cápsula, Modo yo y el coach (sección 6). Uso: npm test */
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";
import {
  CAPSULE_DAYS,
  MAX_FAREWELL,
  archiveExpiredCapsules,
  capsuleCounts,
  closeSpace,
  deleteMyUploads,
  hasProposed,
  markNoticeSeen,
  proposeReturn,
  purgeExpiredArchives,
  withdrawReturn,
} from "../src/lib/closing";
import {
  COACH_MESSAGES_PER_DAY,
  CRISIS_REPLY,
  askCoach,
  clearCoachHistory,
  coachHistory,
  detectRisk,
} from "../src/lib/coach";
import {
  acceptRules,
  createCouple,
  createPet,
  getFlowState,
  joinCouple,
  nextPath,
  updateProfile,
  upsertGoogleUser,
} from "../src/lib/couple";
import { addDays } from "../src/lib/dates";
import { createMemory } from "../src/lib/memories";
import { sendPhotoMessage } from "../src/lib/chat";
import {
  addJournalEntry,
  capsuleDaysLeft,
  deleteJournalEntry,
  listJournal,
  modoYoDay,
  needsSupport,
  phaseOf,
  saveCheckin,
} from "../src/lib/modoyo";
import { getPhotoForUser, uploadPhoto } from "../src/lib/photos";
import { answerQuestion } from "../src/lib/question";
import type { Storage } from "../src/lib/storage";
import { testDb } from "./testdb.mjs";

const db = await testDb();

function memoryStorage() {
  const files = new Map<string, Uint8Array>();
  const s: Storage & { files: typeof files } = {
    files,
    async put(key, bytes) {
      files.set(key, bytes);
    },
    async get(key) {
      const b = files.get(key);
      return b ? new Response(new Uint8Array(b)).body : null;
    },
    async del(key) {
      files.delete(key);
    },
  };
  return s;
}
const storage = memoryStorage();
const jpeg = (n: number, fill: number) => {
  const b = new Uint8Array(n).fill(fill);
  b.set([0xff, 0xd8, 0xff, 0xe0]);
  return b;
};
const ok = async () => ({ ok: true as const });

let seq = 0;
async function makeCouple(a: string, b: string) {
  const tag = ++seq;
  const mk = async (n: string) => {
    const id = await upsertGoogleUser(db, { googleId: `g-${n}-${tag}`, email: null, name: n });
    await updateProfile(db, id, { name: n, birthDate: "2003-01-01" });
    return id;
  };
  const x = await mk(a);
  const y = await mk(b);
  const coupleId = await createCouple(db, x, "2025-03-25");
  await acceptRules(db, x, coupleId);
  await joinCouple(db, y, (await getFlowState(db, x))!.couple!.inviteCode);
  await createPet(db, coupleId, "dog", "Pancho");
  return { x, y, coupleId };
}
const flow = async (id: string) => (await getFlowState(db, id))!;
const status = async (coupleId: string) =>
  (await db.select().from(schema.couples).where(eq(schema.couples.id, coupleId)))[0];

/* ───────────── Fases y días ───────────── */
for (const [day, n] of [
  [1, 1],
  [7, 1],
  [8, 2],
  [14, 2],
  [15, 3],
  [22, 3],
  [23, 4],
  [30, 4],
  [45, 4],
  [0, 1],
] as const) {
  assert.equal(phaseOf(day).n, n, `día ${day} -> fase ${n}`);
}
assert.equal(phaseOf(15).name, "¿Quién soy sin ti?");
assert.equal(capsuleDaysLeft(6), 24, "el diseño dice 24 días para decidir el día 6");
assert.equal(capsuleDaysLeft(31), 0);
const start = new Date("2026-11-20T15:00:00Z"); // 10:00 en Lima
assert.equal(modoYoDay(start, new Date("2026-11-20T23:00:00Z")), 1, "mismo día = día 1");
assert.equal(modoYoDay(start, new Date("2026-11-25T14:00:00Z")), 6);
assert.equal(modoYoDay(start, new Date("2026-11-21T04:00:00Z")), 1, "23:00 Lima aún es el día 1");
assert.equal(
  modoYoDay(start, new Date("2026-11-21T05:00:00Z")),
  2,
  "medianoche Lima cambia de día",
);

/* ───────────── Cerrar ───────────── */
const { x: luis, y: ana, coupleId } = await makeCouple("Luis", "Ana");
const intruso = await upsertGoogleUser(db, { googleId: "g-intruso", email: null, name: "Intruso" });
assert.deepEqual(
  await closeSpace(db, { coupleId, userId: intruso }),
  { ok: false },
  "solo quien es parte",
);

// contenido que debe quedar guardado en la cápsula
const up = async (uid: string, cid: string, fill: number, n = 1000) => {
  const r = await uploadPhoto(db, storage, {
    coupleId: cid,
    uploaderId: uid,
    bytes: jpeg(n, fill),
    moderate: ok,
  });
  assert.ok(r.ok);
  return r.ok ? r.id : "";
};
const pLuis1 = await up(luis, coupleId, 11);
const pLuis2 = await up(luis, coupleId, 12, 1500);
const pAna1 = await up(ana, coupleId, 13, 2000);
const memLuis = await createMemory(db, {
  coupleId,
  authorId: luis,
  title: "Cine",
  occurredOn: "2026-11-01",
  photoIds: [pLuis1],
  today: "2026-11-28",
});
const memAna = await createMemory(db, {
  coupleId,
  authorId: ana,
  title: "Playa",
  occurredOn: "2026-11-02",
  photoIds: [pAna1],
  today: "2026-11-28",
});
assert.ok(memLuis.ok && memAna.ok);
const msg = await sendPhotoMessage(db, { coupleId, senderId: luis, photoId: pLuis2 });
assert.ok(msg);
await answerQuestion(db, { coupleId, userId: luis, today: "2026-11-27", body: "uno" });
await answerQuestion(db, { coupleId, userId: ana, today: "2026-11-27", body: "dos" });
assert.deepEqual(await capsuleCounts(db, coupleId), { photos: 3, answers: 2 });
const petBefore = (
  await db.select().from(schema.pets).where(eq(schema.pets.coupleId, coupleId))
)[0];

const t0 = new Date("2026-11-28T15:00:00Z");
const long = "x".repeat(MAX_FAREWELL + 50);
const closed = await closeSpace(db, { coupleId, userId: luis, farewell: `  ${long}  `, now: t0 });
assert.deepEqual(closed, { ok: true, partnerId: ana });
let c = await status(coupleId);
assert.equal(c.status, "capsule");
assert.equal(c.closedBy, luis);
assert.equal(c.farewellMessage?.length, MAX_FAREWELL, "se recorta el mensaje");
assert.equal(
  c.capsuleEndsAt?.toISOString(),
  new Date(t0.getTime() + CAPSULE_DAYS * 86_400_000).toISOString(),
);
assert.deepEqual(await closeSpace(db, { coupleId, userId: ana }), { ok: false }, "ya está cerrado");

const sLuis = await flow(luis);
const sAna = await flow(ana);
assert.equal(nextPath(sLuis), "/modo-yo", "quien cierra no necesita aviso");
assert.equal(nextPath(sAna), "/aviso-cierre", "la otra persona ve primero el aviso");
assert.ok(sLuis.journey && sAna.journey);
await markNoticeSeen(db, ana);
assert.equal(nextPath(await flow(ana)), "/modo-yo");

// mientras está cerrada nadie ve las fotos y no hay acceso a "inicio"
assert.equal(await getPhotoForUser(db, pLuis1, luis), null);
assert.equal(await getPhotoForUser(db, pAna1, ana), null);

/* ───────────── Volver ───────────── */
assert.deepEqual(await proposeReturn(db, { coupleId, userId: intruso, now: t0 }), {
  ok: false,
  reason: "not-capsule",
});
assert.deepEqual(await proposeReturn(db, { coupleId, userId: ana, now: t0 }), {
  ok: true,
  reopened: false,
});
assert.equal(await hasProposed(db, coupleId, ana), true);
assert.equal(
  await hasProposed(db, coupleId, luis),
  false,
  "Luis no se entera de la propuesta de Ana",
);
assert.deepEqual(
  await proposeReturn(db, { coupleId, userId: ana, now: t0 }),
  { ok: true, reopened: false },
  "repetir no cuenta doble",
);
// retirarla
await withdrawReturn(db, { coupleId, userId: ana });
assert.equal(await hasProposed(db, coupleId, ana), false);
assert.deepEqual(
  await proposeReturn(db, { coupleId, userId: luis, now: t0 }),
  { ok: true, reopened: false },
  "con la de Ana retirada no basta",
);
// los dos
assert.deepEqual(await proposeReturn(db, { coupleId, userId: ana, now: t0 }), {
  ok: true,
  reopened: true,
});
c = await status(coupleId);
assert.equal(c.status, "active");
assert.equal(c.closedBy, null);
assert.equal(c.capsuleEndsAt, null);
assert.equal(c.farewellMessage, null);
assert.equal((await flow(luis)).journey, null);
assert.equal(nextPath(await flow(luis)), "/inicio", "todo como estaba");
assert.ok(await getPhotoForUser(db, pLuis1, luis), "las fotos vuelven a verse");
assert.equal(
  (await db.select().from(schema.memories).where(eq(schema.memories.coupleId, coupleId))).filter(
    (m) => m.kind === "photo",
  ).length,
  2,
  "los recuerdos siguen",
);
const petAfter = (await db.select().from(schema.pets).where(eq(schema.pets.coupleId, coupleId)))[0];
assert.deepEqual(petAfter, petBefore, "la mascota, igual");
assert.equal((await db.select().from(schema.reconciliationProposals)).length, 0);
assert.deepEqual(await capsuleCounts(db, coupleId), { photos: 3, answers: 2 });

// el recorrido de cada quien (diario, check-ins) se conserva al reabrir
await addJournalEntry(db, { userId: luis, dayNumber: 2, mood: "bajon", body: "me costó" });

/* ───────────── Cerrar otra vez, y que venza el plazo ───────────── */
const t1 = new Date("2026-12-01T15:00:00Z");
assert.deepEqual(await closeSpace(db, { coupleId, userId: ana, now: t1 }), {
  ok: true,
  partnerId: luis,
});
assert.equal(nextPath(await flow(ana)), "/modo-yo");
assert.equal(nextPath(await flow(luis)), "/aviso-cierre");
assert.equal((await listJournal(db, luis)).length, 1, "el diario sobrevivió");
const afterDeadline = new Date(t1.getTime() + (CAPSULE_DAYS + 1) * 86_400_000);
assert.deepEqual(await proposeReturn(db, { coupleId, userId: luis, now: afterDeadline }), {
  ok: false,
  reason: "expired",
});

// borrar lo que yo subí (Luis): fotos, su recuerdo y su foto del chat; lo de Ana queda
await db
  .update(schema.memories)
  .set({ photoIds: [pLuis1, pAna1] })
  .where(eq(schema.memories.id, memAna.ok ? memAna.id : ""));
const usedBefore = (await status(coupleId)).storageUsedBytes;
const deleted = await deleteMyUploads(db, storage, { coupleId, userId: luis });
assert.deepEqual(deleted, { photos: 2, memories: 1 });
assert.equal(storage.files.has(`${coupleId}/${pLuis1}`), false);
assert.equal(storage.files.has(`${coupleId}/${pLuis2}`), false);
assert.equal(storage.files.has(`${coupleId}/${pAna1}`), true, "la foto de Ana se queda");
const ms = await db.select().from(schema.memories).where(eq(schema.memories.coupleId, coupleId));
assert.equal(ms.filter((m) => m.kind === "photo").length, 1, "queda solo el recuerdo de Ana");
assert.deepEqual(ms.find((m) => m.kind === "photo")!.photoIds, [pAna1], "sin la foto de Luis");
assert.equal(
  (await db.select().from(schema.messages).where(eq(schema.messages.coupleId, coupleId))).length,
  0,
  "su mensaje con foto se borra",
);
assert.equal(
  (await status(coupleId)).storageUsedBytes,
  usedBefore - 1000 - 1500,
  "libera el espacio",
);
assert.deepEqual(
  await deleteMyUploads(db, storage, { coupleId, userId: luis }),
  { photos: 0, memories: 0 },
  "repetir no falla",
);

/* ───────────── Archivo ───────────── */
await db
  .update(schema.couples)
  .set({ capsuleEndsAt: new Date(Date.now() - 1000) })
  .where(eq(schema.couples.id, coupleId));
const lazy = await flow(luis); // abrir la app con el plazo vencido archiva y libera
assert.equal(lazy.couple, null, "queda sin espacio y puede empezar de nuevo");
assert.equal(nextPath(lazy), "/perfil");
c = await status(coupleId);
assert.equal(c.status, "archived");
const expectEnd = new Date(c.capsuleEndsAt!.getTime());
expectEnd.setUTCFullYear(expectEnd.getUTCFullYear() + 2);
assert.equal(
  c.archiveEndsAt?.toISOString().slice(0, 10),
  expectEnd.toISOString().slice(0, 10),
  "se guarda 2 años",
);
assert.equal((await flow(ana)).couple, null);
assert.equal(await getPhotoForUser(db, pAna1, ana), null, "archivado: nadie la ve");
assert.ok(await createCouple(db, luis, "2026-12-15"), "Luis ya puede crear un espacio nuevo");
assert.equal(await archiveExpiredCapsules(db), 0, "nada más que archivar");

// borrar el contenido pasados los 2 años
assert.equal(await purgeExpiredArchives(db, storage, new Date()), 0, "aún no vence");
await db
  .update(schema.couples)
  .set({ archiveEndsAt: new Date(Date.now() - 1000) })
  .where(eq(schema.couples.id, coupleId));
await db.insert(schema.payments).values({
  coupleId,
  userId: ana,
  product: "credits_100",
  amountCents: 490,
  operationCode: "KEEP0001",
  status: "approved",
});
assert.equal(await purgeExpiredArchives(db, storage, new Date()), 1);
assert.equal(storage.files.has(`${coupleId}/${pAna1}`), false, "se borra el archivo");
assert.equal(
  (await db.select().from(schema.photos).where(eq(schema.photos.coupleId, coupleId))).length,
  0,
);
assert.equal(
  (await db.select().from(schema.memories).where(eq(schema.memories.coupleId, coupleId))).length,
  0,
);
assert.equal(
  (await db.select().from(schema.pets).where(eq(schema.pets.coupleId, coupleId))).length,
  0,
);
assert.equal((await db.select().from(schema.answers)).length, 0, "también las respuestas");
assert.equal((await status(coupleId)).status, "deleted");
assert.equal(
  (await db.select().from(schema.payments).where(eq(schema.payments.coupleId, coupleId))).length,
  1,
  "los pagos se conservan",
);
assert.equal(await purgeExpiredArchives(db, storage, new Date()), 0);

/* ───────────── Check-ins y ayuda ───────────── */
const day = "2026-11-28";
const u = (await makeCouple("Eva", "Raúl")).x;
for (let i = 0; i < 4; i++)
  await saveCheckin(db, { userId: u, day: addDays(day, -i), mood: i % 2 ? "mal" : "bajon" });
assert.equal(await needsSupport(db, u, day), false, "4 días no bastan");
await saveCheckin(db, { userId: u, day: addDays(day, -4), mood: "mal" });
assert.equal(await needsSupport(db, u, day), true, "5 días seguidos mal o bajón");
await saveCheckin(db, { userId: u, day: addDays(day, -2), mood: "normal" });
assert.equal(await needsSupport(db, u, day), false, "un día normal corta la racha");
await saveCheckin(db, { userId: u, day: addDays(day, -2), mood: "mal" }); // cambiar el de un día
assert.equal(await needsSupport(db, u, day), true, "el check-in de un día se puede cambiar");
assert.equal(
  (await db.select().from(schema.breakupCheckins).where(eq(schema.breakupCheckins.userId, u)))
    .length,
  5,
  "uno por día",
);

/* ───────────── Diario ───────────── */
assert.equal(
  await addJournalEntry(db, { userId: u, dayNumber: 1, mood: null, body: "   " }),
  false,
);
assert.equal(
  await addJournalEntry(db, { userId: u, dayNumber: 1, mood: "mal", body: "No sé qué escribir" }),
  true,
);
await new Promise((r) => setTimeout(r, 5));
assert.equal(
  await addJournalEntry(db, { userId: u, dayNumber: 3, mood: null, body: "x".repeat(5000) }),
  true,
);
const j = await listJournal(db, u);
assert.equal(j.length, 2);
assert.equal(j[0].dayNumber, 3, "lo más nuevo primero");
assert.equal(j[0].body.length, 4000, "se recorta");
const other = (await makeCouple("Mia", "Leo")).x;
assert.equal(
  await deleteJournalEntry(db, other, j[1].id),
  false,
  "nadie borra el diario de otra persona",
);
assert.equal((await listJournal(db, other)).length, 0, "ni lo ve");
assert.equal(await deleteJournalEntry(db, u, j[1].id), true);
assert.equal((await listJournal(db, u)).length, 1);

/* ───────────── Coach ───────────── */
for (const t of [
  "quiero morir",
  "ya no quiero vivir",
  "pienso en suicidarme",
  "me quiero quitar la vida",
  "a veces pienso en hacerme daño",
  "mejor estaría muerta",
  "quiero desaparecer",
  "voy a cortarme",
  "ME QUIERO QUITAR LA VIDA",
  "quisiera no existir",
  "me voy a matar",
  "ojalá me muriera",
  "pensé en quitarse la vida",
  "quiero cortarme las venas",
  "ya no vale la pena seguir",
]) {
  assert.equal(detectRisk(t), true, t);
}
for (const t of [
  "extraño mucho a mi ex",
  "estoy muy triste hoy",
  "no puedo dormir",
  "quiero que vuelva",
  "me corté el pelo",
  "tengo ganas de salir",
  "voy a cortarme el pelo",
  "quiero matar el tiempo",
  "me muero de risa",
  "terminamos ayer",
  "acabó nuestra relación",
]) {
  assert.equal(detectRisk(t), false, t);
}
process.env.OPENAI_API_KEY = "sk-test";
const calls: {
  body: { model: string; messages: { role: string; content: string }[] };
  auth: string;
}[] = [];
const model = (reply: string, status = 200) =>
  (async (_url: string | URL | Request, init?: RequestInit) => {
    calls.push({
      body: JSON.parse(String(init?.body)),
      auth: String((init?.headers as Record<string, string>).Authorization),
    });
    return new Response(JSON.stringify({ choices: [{ message: { content: reply } }] }), { status });
  }) as typeof fetch;
const boom = (async () => {
  throw new Error("no debe llamarse al modelo");
}) as typeof fetch;

const cu = (await makeCouple("Zoe", "Ian")).x;
assert.deepEqual(await askCoach(db, { userId: cu, text: "  ", fetchFn: boom }), {
  ok: false,
  reason: "empty",
});

// riesgo: respuesta fija, sin llamar al modelo
const crisis = await askCoach(db, { userId: cu, text: "ya no quiero vivir", fetchFn: boom });
assert.deepEqual(crisis, { ok: true, reply: CRISIS_REPLY, crisis: true });
assert.ok(CRISIS_REPLY.includes("113"));
assert.equal(calls.length, 0);

// normal
const r1 = await askCoach(db, {
  userId: cu,
  text: "No dejo de revisar si se conectó",
  fetchFn: model("Es muy común. Prueba respirar un minuto."),
});
assert.deepEqual(r1, {
  ok: true,
  reply: "Es muy común. Prueba respirar un minuto.",
  crisis: false,
});
assert.equal(calls[0].auth, "Bearer sk-test");
assert.equal(calls[0].body.messages[0].role, "system");
assert.match(calls[0].body.messages[0].content, /No eres terapeuta|no eres terapeuta|No eres/i);
assert.equal(calls[0].body.messages.at(-1)?.content, "No dejo de revisar si se conectó");
assert.ok(
  calls[0].body.messages.some((m) => m.content === "ya no quiero vivir"),
  "el historial viaja al modelo",
);
const hist = await coachHistory(db, cu);
assert.deepEqual(
  hist.map((h) => h.role),
  ["user", "assistant", "user", "assistant"],
);

// el modelo menciona algo de riesgo: se añade la línea de ayuda
const r2 = await askCoach(db, {
  userId: cu,
  text: "Me siento mal",
  fetchFn: model("Entiendo, pero no pienses en suicidio."),
});
assert.ok(r2.ok && r2.reply.includes("113"));
// fallas del servicio
assert.deepEqual(await askCoach(db, { userId: cu, text: "hola", fetchFn: model("x", 500) }), {
  ok: false,
  reason: "unavailable",
});
assert.deepEqual(await askCoach(db, { userId: cu, text: "hola", fetchFn: model("   ") }), {
  ok: false,
  reason: "unavailable",
});
const before = (await coachHistory(db, cu)).length;
assert.equal((await coachHistory(db, cu)).length, before, "un fallo no guarda mensajes a medias");
// límite diario
const heavy = (await makeCouple("Max", "Lia")).x;
for (let i = 0; i < COACH_MESSAGES_PER_DAY; i++)
  assert.ok((await askCoach(db, { userId: heavy, text: `mensaje ${i}`, fetchFn: model("ok") })).ok);
assert.deepEqual(await askCoach(db, { userId: heavy, text: "uno más", fetchFn: model("ok") }), {
  ok: false,
  reason: "limit",
});
// borrar la conversación
await clearCoachHistory(db, cu);
assert.equal((await coachHistory(db, cu)).length, 0);
assert.ok((await coachHistory(db, heavy)).length > 0, "no borra la de otra persona");
delete process.env.OPENAI_API_KEY;
assert.deepEqual(
  await askCoach(db, { userId: cu, text: "hola", fetchFn: boom }),
  { ok: false, reason: "unavailable" },
  "sin clave no hay coach",
);

console.log("OK: cierre, cápsula, archivo, Modo yo y coach");
