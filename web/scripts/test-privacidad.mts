/** Pruebas de ciclo cifrado, borrado de cuenta y descarga de datos (sección 7). Uso: npm test */
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import * as schema from "../src/db/schema";
import { deleteAccount } from "../src/lib/account";
import { CONFIRM_WORD, DELETED_NAME, TERMS_VERSION } from "../src/lib/constants";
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
import { addDays, todayLima } from "../src/lib/dates";
import { sendMessage } from "../src/lib/chat";
import { answerQuestion } from "../src/lib/question";
import { buildUserExport } from "../src/lib/export";
import { createMemory } from "../src/lib/memories";
import { createPayment } from "../src/lib/payments";
import { uploadPhoto } from "../src/lib/photos";
import { addJournalEntry } from "../src/lib/modoyo";
import { saveMood } from "../src/lib/mood";
import { firstName } from "../src/lib/ui";
import type { Storage } from "../src/lib/storage";
import { testDb } from "./testdb.mjs";

process.env.CYCLE_ENCRYPTION_KEY = randomBytes(32).toString("base64");
const { cryptoEnabled, decryptJson, encryptJson } = await import("../src/lib/crypto");
const cycle = await import("../src/lib/cycle");

const db = await testDb();
const files = new Map<string, Uint8Array>();
const storage: Storage = {
  async put(k, b) {
    files.set(k, b);
  },
  async get(k) {
    const b = files.get(k);
    return b ? new Response(new Uint8Array(b)).body : null;
  },
  async del(k) {
    files.delete(k);
  },
};
const jpeg = (n: number, fill: number) => {
  const b = new Uint8Array(n).fill(fill);
  b.set([0xff, 0xd8, 0xff, 0xe0]);
  return b;
};

/* ───────────── Cifrado ───────────── */
assert.equal(cryptoEnabled(), true);
const t1 = encryptJson({ start: "2026-11-01" }, "user-a");
const t2 = encryptJson({ start: "2026-11-01" }, "user-a");
assert.notEqual(t1, t2, "cada dato lleva su propio IV");
assert.ok(
  !t1.includes("2026-11-01") && !Buffer.from(t1, "utf8").includes("2026"),
  "no hay texto legible",
);
assert.deepEqual(decryptJson(t1, "user-a"), { start: "2026-11-01" });
assert.throws(() => decryptJson(t1, "user-b"), "no se puede leer como otra persona");
const parts = t1.split(".");
const flipped = [
  parts[0],
  parts[1],
  Buffer.from(Buffer.from(parts[2], "base64url").map((b, i) => (i === 0 ? b ^ 1 : b))).toString(
    "base64url",
  ),
  parts[3],
].join(".");
assert.throws(() => decryptJson(flipped, "user-a"), "un dato alterado no se lee");
assert.throws(() => decryptJson("v9.a.b.c", "user-a"), /Formato/);
assert.throws(() => decryptJson("basura", "user-a"));
const goodKey = process.env.CYCLE_ENCRYPTION_KEY;
process.env.CYCLE_ENCRYPTION_KEY = Buffer.alloc(16).toString("base64");
assert.equal(cryptoEnabled(), false, "una clave corta apaga el ciclo sin romper la página");
assert.throws(() => encryptJson({ a: 1 }, "u"), /32 bytes/, "y nunca cifra con ella");
delete process.env.CYCLE_ENCRYPTION_KEY;
assert.equal(cryptoEnabled(), false, "sin clave el ciclo queda apagado");
assert.throws(() => encryptJson({}, "x"), /Falta/);
process.env.CYCLE_ENCRYPTION_KEY = goodKey;

/* ───────────── Cálculo del ciclo ───────────── */
const today = "2026-11-28";
assert.deepEqual(cycle.predict([], today), {
  avg: 28,
  next: null,
  daysUntil: null,
  lastStart: null,
  basedOn: 0,
});
const one = cycle.predict(["2026-11-10"], today);
assert.equal(one.avg, 28, "con un solo dato se usa 28");
assert.equal(one.next, "2026-12-08");
assert.equal(one.daysUntil, 10);
const many = cycle.predict(["2026-08-01", "2026-08-30", "2026-09-27", "2026-10-26"], today); // 29, 28, 29
assert.equal(many.avg, 29);
assert.equal(many.basedOn, 3);
assert.equal(
  many.next,
  "2026-11-24" > today ? "2026-11-24" : "2026-12-23",
  "si el previsto ya pasó, avanza de ciclo",
);
assert.equal(many.next, "2026-12-23");
assert.equal(
  cycle.predict(["2026-01-01", "2026-05-01", "2026-05-29"], today).avg,
  28,
  "un hueco de 120 días se ignora",
);
assert.equal(
  cycle.predict(["2026-10-01", "2026-10-01"], today).lastStart,
  "2026-10-01",
  "repetidos cuentan una vez",
);
assert.equal(
  cycle.nearPeriod(cycle.predict(["2026-11-01"], "2026-11-28"), "2026-11-28"),
  true,
  "faltan 1 día",
);
assert.equal(cycle.nearPeriod(cycle.predict(["2026-11-20"], "2026-11-28"), "2026-11-28"), false);
assert.equal(
  cycle.nearPeriod(cycle.predict(["2026-11-26"], "2026-11-28"), "2026-11-28"),
  true,
  "primeros días tras un inicio",
);

/* ───────────── Ciclo con consentimiento ───────────── */
let seq = 0;
async function makeCouple(a: string, b: string) {
  const tag = ++seq;
  const mk = async (n: string) => {
    const id = await upsertGoogleUser(db, {
      googleId: `g-${n}-${tag}`,
      email: `${n}${tag}@x.com`,
      name: n,
    });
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
const { x: luis, y: ana, coupleId } = await makeCouple("Luis", "Ana");
const luisRow = (await db.select().from(schema.users).where(eq(schema.users.id, luis)))[0];
assert.ok(luisRow.termsAcceptedAt, "se guarda cuándo aceptó los términos");
assert.equal(luisRow.termsVersion, TERMS_VERSION);

const real = todayLima();
assert.deepEqual(
  await cycle.addPeriod(db, { userId: luis, start: real }),
  { ok: false, reason: "consent" },
  "sin consentimiento no se guarda",
);
assert.deepEqual(
  await cycle.activateCycle(db, { userId: luis, acceptStorage: false, suggestCare: true }),
  { ok: false, reason: "consent" },
);
assert.equal(await cycle.getConsent(db, luis), null);
assert.deepEqual(
  await cycle.activateCycle(db, { userId: luis, acceptStorage: true, suggestCare: false }),
  { ok: true },
);
assert.deepEqual(
  await cycle.addPeriod(db, { userId: luis, start: addDays(real, 1) }),
  { ok: false, reason: "date" },
  "no futuro",
);
assert.deepEqual(
  await cycle.addPeriod(db, { userId: luis, start: addDays(real, -500) }),
  { ok: false, reason: "date" },
  "muy viejo",
);
assert.deepEqual(await cycle.addPeriod(db, { userId: luis, start: "nada" }), {
  ok: false,
  reason: "date",
});
for (const d of [-85, -57, -28])
  assert.deepEqual(await cycle.addPeriod(db, { userId: luis, start: addDays(real, d) }), {
    ok: true,
    duplicate: false,
  });
assert.deepEqual(
  await cycle.addPeriod(db, { userId: luis, start: addDays(real, -28) }),
  { ok: true, duplicate: true },
  "no duplica",
);

// en la base solo hay datos cifrados
const stored = await db
  .select()
  .from(schema.cycleEntries)
  .where(eq(schema.cycleEntries.userId, luis));
assert.equal(stored.length, 3);
for (const row of stored) {
  assert.ok(row.encryptedPayload.startsWith("v1."));
  assert.ok(!/\d{4}-\d{2}-\d{2}/.test(row.encryptedPayload), "ninguna fecha legible");
}
const periods = await cycle.listPeriods(db, luis);
assert.deepEqual(
  periods.map((p) => p.start),
  [addDays(real, -28), addDays(real, -57), addDays(real, -85)],
);
// copiar un dato cifrado a otra persona no sirve
await db
  .insert(schema.cycleEntries)
  .values({ userId: ana, encryptedPayload: stored[0].encryptedPayload });
assert.deepEqual(await cycle.listPeriods(db, ana), [], "no se descifra con otra identidad");
await db.delete(schema.cycleEntries).where(eq(schema.cycleEntries.userId, ana));

assert.equal(
  await cycle.deletePeriod(db, ana, periods[0].id),
  false,
  "nadie borra el de otra persona",
);
assert.equal(await cycle.deletePeriod(db, luis, periods[2].id), true);
assert.equal((await cycle.listPeriods(db, luis)).length, 2);

// sugerir cuidados: solo si la persona lo pidió, y sin revelar fechas
assert.equal(
  await cycle.shouldSuggestCare(db, luis, addDays(real, 0)),
  false,
  "desactivado por defecto",
);
await cycle.setSuggestCare(db, luis, true);
const next = cycle.predict(
  (await cycle.listPeriods(db, luis)).map((p) => p.start),
  real,
);
assert.equal(
  await cycle.shouldSuggestCare(db, luis, addDays(next.next!, -2)),
  true,
  "2 días antes",
);
assert.equal(await cycle.shouldSuggestCare(db, luis, addDays(next.next!, -10)), false);

// recordatorio neutro, una vez
await db.insert(schema.pushSubscriptions).values({
  userId: luis,
  endpoint: "https://push.example/x",
  p256dh: "p".repeat(20),
  auth: "a".repeat(20),
});
const sent: { userId: string; body: string }[] = [];
const send = async (userId: string, p: { body: string }) => {
  sent.push({ userId, body: p.body });
  return 1;
};
const dayBefore = new Date(`${addDays(next.next!, -1)}T17:00:00Z`); // 12:00 en Lima
assert.deepEqual(
  await cycle.runCycleReminders(db, send, new Date(`${addDays(next.next!, -3)}T17:00:00Z`)),
  { checked: 1, sent: 0 },
);
assert.deepEqual(await cycle.runCycleReminders(db, send, dayBefore), { checked: 1, sent: 1 });
assert.equal(sent[0].body, "Un recordatorio para ti 💛");
assert.ok(!/per[ií]odo|ciclo|menstru/i.test(sent[0].body), "el aviso no dice de qué se trata");
assert.deepEqual(
  await cycle.runCycleReminders(db, send, dayBefore),
  { checked: 1, sent: 0 },
  "no se repite",
);

// desactivar borra todo
await cycle.deactivateCycle(db, luis);
assert.equal(await cycle.getConsent(db, luis), null);
assert.equal(
  (await db.select().from(schema.cycleEntries).where(eq(schema.cycleEntries.userId, luis))).length,
  0,
);
await db.delete(schema.pushSubscriptions).where(eq(schema.pushSubscriptions.userId, luis));

/* ───────────── Contenido para borrar y exportar ───────────── */
await cycle.activateCycle(db, { userId: luis, acceptStorage: true, suggestCare: true });
await cycle.addPeriod(db, { userId: luis, start: addDays(real, -10) });
const up = async (uid: string, fill: number) => {
  const r = await uploadPhoto(db, storage, {
    coupleId,
    uploaderId: uid,
    bytes: jpeg(1200, fill),
    moderate: async () => ({ ok: true }),
  });
  assert.ok(r.ok);
  return r.ok ? r.id : "";
};
const pLuis = await up(luis, 21);
const pAna = await up(ana, 22);
const mem = await createMemory(db, {
  coupleId,
  authorId: luis,
  title: "Cine con Luis",
  occurredOn: "2026-11-01",
  photoIds: [pLuis],
  today: "2026-11-28",
});
assert.ok(mem.ok);
await createMemory(db, {
  coupleId,
  authorId: ana,
  title: "Playa de Ana",
  occurredOn: "2026-11-02",
  photoIds: [pAna],
  today: "2026-11-28",
});
await sendMessage(db, { coupleId, senderId: luis, body: "mensaje de Luis" });
await sendMessage(db, { coupleId, senderId: ana, body: "mensaje privado de Ana" });
await answerQuestion(db, {
  coupleId,
  userId: luis,
  today: "2026-11-27",
  body: "respuesta de Luis",
});
await answerQuestion(db, { coupleId, userId: ana, today: "2026-11-27", body: "respuesta de Ana" });
await saveMood(db, {
  userId: luis,
  day: "2026-11-27",
  mood: "bajon",
  note: "nota secreta de Luis",
  needsCare: true,
});
await addJournalEntry(db, { userId: luis, dayNumber: 1, mood: "mal", body: "diario de Luis" });
await addJournalEntry(db, { userId: ana, dayNumber: 1, mood: null, body: "diario de Ana" });
await db
  .insert(schema.coachMessages)
  .values({ userId: luis, role: "user", body: "le hablé al coach" });
await db.insert(schema.pushSubscriptions).values({
  userId: luis,
  endpoint: "https://push.example/luis",
  p256dh: "p".repeat(20),
  auth: "a".repeat(20),
});
const pay = await createPayment(db, {
  coupleId,
  userId: luis,
  product: "credits_100",
  operationCode: "OP123456",
  yapeName: "Luis Pérez",
});
assert.ok(pay.ok);

/* ───────────── Descargar mis datos ───────────── */
const exp = await buildUserExport(db, luis);
assert.ok(exp);
const json = JSON.stringify(exp);
for (const mine of [
  "mensaje de Luis",
  "respuesta de Luis",
  "nota secreta de Luis",
  "diario de Luis",
  "le hablé al coach",
  "Cine con Luis",
  "OP123456",
  "Luis Pérez",
  addDays(real, -10),
]) {
  assert.ok(json.includes(mine), `incluye lo mío: ${mine}`);
}
for (const theirs of [
  "mensaje privado de Ana",
  "respuesta de Ana",
  "diario de Ana",
  "Playa de Ana",
  pAna,
]) {
  assert.ok(!json.includes(theirs), `no incluye lo de la otra persona: ${theirs}`);
}
assert.ok(!json.includes("encrypted"), "el ciclo se entrega descifrado, no el dato interno");
assert.equal(exp.registroDeCiclo?.iniciosDePeriodo.length, 1);
assert.ok(exp.fotosQueSubiste.some((p) => p.id === pLuis));
assert.equal(await buildUserExport(db, "00000000-0000-0000-0000-000000000000"), null);

/* ───────────── Borrar la cuenta ───────────── */
assert.deepEqual(await deleteAccount(db, storage, { userId: luis, confirm: "borrar ya" }), {
  ok: false,
  reason: "confirm",
});
assert.deepEqual(await deleteAccount(db, storage, { userId: luis, confirm: "" }), {
  ok: false,
  reason: "confirm",
});
assert.equal(
  (await db.select().from(schema.users).where(eq(schema.users.id, luis)))[0].deletedAt,
  null,
  "sin confirmar no se borra nada",
);
assert.deepEqual(
  await deleteAccount(db, storage, {
    userId: "00000000-0000-0000-0000-000000000000",
    confirm: CONFIRM_WORD,
  }),
  { ok: false, reason: "not-found" },
);

const del = await deleteAccount(db, storage, { userId: luis, confirm: " borrar " });
assert.deepEqual(
  del,
  { ok: true, partnerId: ana, closedSpace: true },
  "cierra el espacio y avisa a la pareja",
);

const after = (await db.select().from(schema.users).where(eq(schema.users.id, luis)))[0];
assert.equal(after.name, DELETED_NAME);
assert.equal(after.email, null);
assert.equal(after.birthDate, null);
assert.equal(after.googleId, `deleted:${luis}`);
assert.ok(after.deletedAt);
const none = async (table: PgTable, col: PgColumn) =>
  (await db.select().from(table).where(eq(col, luis))).length;
for (const [name, table, col] of [
  ["respuestas", schema.answers, schema.answers.userId],
  ["mensajes", schema.messages, schema.messages.senderId],
  ["ánimo", schema.moods, schema.moods.userId],
  ["diario", schema.journalEntries, schema.journalEntries.userId],
  ["coach", schema.coachMessages, schema.coachMessages.userId],
  ["ciclo", schema.cycleEntries, schema.cycleEntries.userId],
  ["consentimiento", schema.cycleConsents, schema.cycleConsents.userId],
  ["avisos", schema.pushSubscriptions, schema.pushSubscriptions.userId],
  ["ajustes", schema.userSettings, schema.userSettings.userId],
  ["fotos", schema.photos, schema.photos.uploaderId],
  ["recorrido", schema.breakupJourneys, schema.breakupJourneys.userId],
] as const) {
  assert.equal(await none(table, col), 0, `se borró: ${name}`);
}
assert.equal(files.has(`${coupleId}/${pLuis}`), false, "su archivo se borró del almacén");
assert.equal(files.has(`${coupleId}/${pAna}`), true, "el de Ana se queda");
const pays = await db.select().from(schema.payments).where(eq(schema.payments.userId, luis));
assert.equal(pays.length, 1, "el pago se conserva (registro contable)");
assert.equal(pays[0].operationCode, "OP123456");
assert.equal(pays[0].amountCents, 490);
assert.equal(pays[0].yapeName, null, "pero sin su nombre");

// lo de Ana sigue intacto y ella recibe el cierre
const anaState = await getFlowState(db, ana);
assert.equal(anaState?.couple?.status, "capsule");
assert.equal(nextPath(anaState!), "/aviso-cierre");
assert.equal(anaState?.partner, null, "Luis ya no está en el espacio");
assert.equal(
  (await db.select().from(schema.answers).where(eq(schema.answers.userId, ana))).length,
  1,
);
assert.equal(
  (await db.select().from(schema.journalEntries).where(eq(schema.journalEntries.userId, ana)))
    .length,
  1,
);
assert.equal(
  (await db.select().from(schema.memories).where(eq(schema.memories.coupleId, coupleId))).filter(
    (m) => m.kind === "photo",
  ).length,
  1,
  "queda el recuerdo de Ana",
);
assert.equal(await getFlowState(db, luis), null, "la cuenta borrada ya no entra");
// repetir no falla
assert.deepEqual(await deleteAccount(db, storage, { userId: luis, confirm: "BORRAR" }), {
  ok: true,
  partnerId: null,
  closedSpace: false,
});
// volver a entrar con la misma cuenta de Google crea una cuenta nueva y vacía
const again = await upsertGoogleUser(db, {
  googleId: `g-Luis-${seq - 0}`,
  email: "luis@x.com",
  name: "Luis",
});
assert.notEqual(again, luis);
assert.equal(firstName(DELETED_NAME), "tu pareja");
assert.equal(firstName(DELETED_NAME, "Ella"), "Ella");
assert.equal(firstName("María José Pérez"), "María");

// una persona esperando sola: se borra su espacio vacío
const solo = await upsertGoogleUser(db, { googleId: "g-solo", email: null, name: "Sola" });
await updateProfile(db, solo, { name: "Sola", birthDate: "2001-01-01" });
const soloCouple = await createCouple(db, solo, "2026-01-01");
assert.deepEqual(await deleteAccount(db, storage, { userId: solo, confirm: "BORRAR" }), {
  ok: true,
  partnerId: null,
  closedSpace: false,
});
assert.equal(
  (await db.select().from(schema.couples).where(eq(schema.couples.id, soloCouple))).length,
  0,
);

// una persona cuyo espacio ya estaba cerrado: la otra sigue en su cápsula
const pair = await makeCouple("Eva", "Raúl");
const { closeSpace } = await import("../src/lib/closing");
assert.ok((await closeSpace(db, { coupleId: pair.coupleId, userId: pair.x })).ok);
assert.deepEqual(await deleteAccount(db, storage, { userId: pair.y, confirm: "BORRAR" }), {
  ok: true,
  partnerId: null,
  closedSpace: false,
});
assert.equal((await getFlowState(db, pair.x))?.couple?.status, "capsule");

console.log("OK: ciclo cifrado, borrar cuenta y descargar datos");

/* ───────────── Sexo (decide si se muestra el ciclo) ───────────── */
{
  const id = await upsertGoogleUser(db, { googleId: "g-sexo", email: "sexo@x.com", name: "Rafa" });
  assert.equal((await getFlowState(db, id))?.user.sex ?? null, null, "sin elegir: null");
  await updateProfile(db, id, { name: "Rafa", birthDate: "2002-02-02", sex: "hombre" });
  assert.equal((await getFlowState(db, id))?.user.sex, "hombre", "se guarda en la cuenta");
  // Guardar el perfil sin elegir no borra lo que ya había
  await updateProfile(db, id, { name: "Rafa", birthDate: "2002-02-02" });
  assert.equal((await getFlowState(db, id))?.user.sex, "hombre");
  await updateProfile(db, id, { name: "Rafa", birthDate: "2002-02-02", sex: "nd" });
  const exp = (await buildUserExport(db, id)) as { cuenta: { sexo: string | null } };
  assert.equal(exp.cuenta.sexo, "nd", "sale en Descargar mis datos");
  await deleteAccount(db, storage, { userId: id, confirm: CONFIRM_WORD });
  const [after] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  assert.equal(after.sex, null, "Borrar mi cuenta lo quita");
  // El valor no puede ser otro que los tres del enum
  await assert.rejects(
    db
      .update(schema.users)
      .set({ sex: "otro" as "nd" })
      .where(eq(schema.users.id, id)),
    "la base rechaza un valor fuera de la lista",
  );
  console.log("OK: sexo en la cuenta");
}

/* ───────────── Conóceme ───────────── */
{
  const { MAX_ANSWER_ABOUT, PREGUNTA_IDS, getAboutMe, saveAboutMe } =
    await import("../src/lib/conoceme");
  const { z } = await import("zod");
  const a = await upsertGoogleUser(db, {
    googleId: "g-conoceme-a",
    email: "a@c.com",
    name: "Alma",
  });
  const b = await upsertGoogleUser(db, {
    googleId: "g-conoceme-b",
    email: "b@c.com",
    name: "Beto",
  });
  assert.deepEqual(await getAboutMe(db, a), {}, "empieza vacío");
  await saveAboutMe(db, { userId: a, questionId: "comida", answer: "  ceviche   con   camote " });
  await saveAboutMe(db, { userId: a, questionId: "lugar", answer: "x".repeat(300) });
  await saveAboutMe(db, { userId: b, questionId: "comida", answer: "lomo saltado" });
  let mine = await getAboutMe(db, a);
  assert.equal(mine.comida, "ceviche con camote", "se limpian los espacios");
  assert.equal(mine.lugar.length, MAX_ANSWER_ABOUT, "se recorta a 120");
  assert.equal((await getAboutMe(db, b)).comida, "lomo saltado", "cada persona tiene las suyas");
  // Cambiar y borrar
  await saveAboutMe(db, { userId: a, questionId: "comida", answer: "anticuchos" });
  await saveAboutMe(db, { userId: a, questionId: "lugar", answer: "   " });
  mine = await getAboutMe(db, a);
  assert.deepEqual(mine, { comida: "anticuchos" }, "vacío = se borra");
  // Solo los ids de la lista
  assert.equal(z.enum(PREGUNTA_IDS).safeParse("comida").success, true);
  assert.equal(z.enum(PREGUNTA_IDS).safeParse("clave").success, false);
  // Descargar mis datos y borrar cuenta
  const exp = (await buildUserExport(db, a)) as {
    conoceme: { pregunta: string; respuesta: string }[];
  };
  assert.deepEqual(
    exp.conoceme.map((r) => [r.pregunta, r.respuesta]),
    [["comida", "anticuchos"]],
  );
  await deleteAccount(db, storage, { userId: a, confirm: CONFIRM_WORD });
  assert.deepEqual(await getAboutMe(db, a), {}, "Borrar mi cuenta las borra");
  assert.equal((await getAboutMe(db, b)).comida, "lomo saltado", "las de otra persona no se tocan");
  console.log("OK: Conóceme");
}

/* ───────────── Lenguaje del amor ───────────── */
{
  const {
    PAIRS,
    getLoveLanguage,
    getSharedLoveLanguage,
    rankLangs,
    saveLoveLanguage,
    setLoveLanguageShare,
    validPicks,
  } = await import("../src/lib/lenguaje");
  const a = await upsertGoogleUser(db, {
    googleId: "g-lenguaje-a",
    email: "la@c.com",
    name: "Lía",
  });
  const b = await upsertGoogleUser(db, {
    googleId: "g-lenguaje-b",
    email: "lb@c.com",
    name: "Bruno",
  });
  // Respuestas: siempre la primera opción de cada par
  const first = PAIRS.map((p) => p[0]);
  const second = PAIRS.map((p) => p[2]);
  assert.equal(validPicks(first), true);
  assert.equal(validPicks(first.slice(0, 9)), false, "faltan respuestas");
  assert.equal(
    validPicks([...first.slice(0, 9), "palabras"]),
    false,
    "una opción que no era de ese par",
  );
  assert.equal(validPicks("palabras"), false);
  assert.equal(
    await saveLoveLanguage(db, { userId: a, picks: ["hack"] }),
    null,
    "el servidor rechaza respuestas inválidas",
  );
  assert.equal(await getLoveLanguage(db, a), null);

  const r = await saveLoveLanguage(db, { userId: a, picks: first });
  assert.equal(r?.top, rankLangs(first)[0].l, "el resultado lo calcula el servidor");
  assert.equal(r?.share, true, "se comparte por defecto");
  assert.equal(await getSharedLoveLanguage(db, a), r?.top, "la pareja lo ve");
  // Ocultarlo: la pareja ya no lo recibe (se filtra en el servidor)
  assert.equal(await setLoveLanguageShare(db, { userId: a, share: false }), true);
  assert.equal(await getSharedLoveLanguage(db, a), null);
  assert.equal((await getLoveLanguage(db, a))?.share, false, "yo sí sigo viendo mi resultado");
  // Rehacer el test reemplaza el resultado y respeta que esté oculto
  const r2 = await saveLoveLanguage(db, { userId: a, picks: second });
  assert.equal(r2?.top, rankLangs(second)[0].l);
  assert.equal(r2?.share, false);
  // Sin test: no hay nada que ocultar
  assert.equal(await setLoveLanguageShare(db, { userId: b, share: false }), false);
  assert.equal(await getSharedLoveLanguage(db, b), null);
  // Descargar mis datos y borrar cuenta
  const exp = (await buildUserExport(db, a)) as { lenguajeDelAmor: { principal: string }[] };
  assert.equal(exp.lenguajeDelAmor[0].principal, r2?.top);
  await deleteAccount(db, storage, { userId: a, confirm: CONFIRM_WORD });
  assert.equal(await getLoveLanguage(db, a), null, "Borrar mi cuenta lo borra");
  console.log("OK: lenguaje del amor");
}

/* ───────────── «Avísame cuando salga» ───────────── */
{
  const {
    FEATURE_IDS,
    featureRequestCounts,
    getMyFeatureRequests,
    notifyFeatureLaunch,
    requestFeature,
  } = await import("../src/lib/proximamente");
  const { z } = await import("zod");
  const a = await upsertGoogleUser(db, { googleId: "g-avisame-a", email: null, name: "Ada" });
  const b = await upsertGoogleUser(db, { googleId: "g-avisame-b", email: null, name: "Ben" });
  assert.deepEqual(await getMyFeatureRequests(db, a), []);
  await requestFeature(db, { userId: a, featureId: "videos" });
  await requestFeature(db, { userId: a, featureId: "videos" }); // repetir no cuenta dos veces
  await requestFeature(db, { userId: a, featureId: "coach-ia" });
  await requestFeature(db, { userId: b, featureId: "videos" });
  assert.deepEqual((await getMyFeatureRequests(db, a)).sort(), ["coach-ia", "videos"]);
  assert.equal(z.enum(FEATURE_IDS).safeParse("inventada").success, false, "solo ids conocidos");
  let counts = await featureRequestCounts(db);
  const v = counts.find((c) => c.id === "videos")!;
  assert.deepEqual([v.total, v.pending], [2, 2]);
  assert.equal(counts[0].id, "videos", "la más pedida primero");
  assert.equal(
    counts.find((c) => c.id === "zumbidos")?.total,
    0,
    "las que nadie pidió también salen",
  );

  // Sale «videos»: se avisa a los 2, una sola vez
  const sent: { userId: string; body: string; url: string }[] = [];
  const send = async (userId: string, p: { body: string; url: string }) => {
    sent.push({ userId, body: p.body, url: p.url });
    return 1;
  };
  assert.deepEqual(await notifyFeatureLaunch(db, "videos", send), { notified: 2, delivered: 2 });
  assert.deepEqual(sent.map((s) => s.userId).sort(), [a, b].sort());
  assert.equal(sent[0].body, "¡Ya salió! Videos en recuerdos ya está en la app ✨");
  assert.equal(sent[0].url, "/recuerdos");
  assert.deepEqual(
    await notifyFeatureLaunch(db, "videos", send),
    { notified: 0, delivered: 0 },
    "no se repite",
  );
  counts = await featureRequestCounts(db);
  assert.equal(counts.find((c) => c.id === "videos")?.pending, 0);
  assert.equal(counts.find((c) => c.id === "coach-ia")?.pending, 1, "las otras siguen pendientes");

  // Descargar mis datos y borrar cuenta
  const exp = (await buildUserExport(db, a)) as { funcionesQuePediste: { funcion: string }[] };
  assert.deepEqual(exp.funcionesQuePediste.map((f) => f.funcion).sort(), ["coach-ia", "videos"]);
  await deleteAccount(db, storage, { userId: a, confirm: CONFIRM_WORD });
  assert.deepEqual(await getMyFeatureRequests(db, a), [], "Borrar mi cuenta los borra");
  assert.equal((await featureRequestCounts(db)).find((c) => c.id === "videos")?.total, 1);
  console.log("OK: Avísame cuando salga");
}

/* ───────────── «Ayúdanos a mejorar» ───────────── */
{
  const {
    FEEDBACK_PER_DAY,
    MAX_FEEDBACK,
    listFeedbackForAdmin,
    markFeedbackRead,
    sendFeedback,
    unreadFeedbackCount,
  } = await import("../src/lib/feedback");
  const a = await upsertGoogleUser(db, { googleId: "g-fb-a", email: "fa@c.com", name: "Fede" });
  const b = await upsertGoogleUser(db, { googleId: "g-fb-b", email: null, name: "Gala" });
  assert.deepEqual(await sendFeedback(db, { userId: a, body: "   " }), {
    ok: false,
    reason: "empty",
  });
  const t0 = new Date("2026-12-10T12:00:00Z");
  assert.deepEqual(
    await sendFeedback(db, { userId: a, body: " Me encanta la mascota ", now: t0 }),
    { ok: true },
  );
  await sendFeedback(db, {
    userId: b,
    body: "x".repeat(MAX_FEEDBACK + 50),
    now: new Date(t0.getTime() + 1000),
  });
  let list = await listFeedbackForAdmin(db, {});
  assert.equal(list[0].name, "Gala", "los más nuevos primero");
  assert.equal(list[0].body.length, MAX_FEEDBACK, "se recorta a 1000");
  assert.equal(list[1].body, "Me encanta la mascota");
  assert.equal(list[1].email, "fa@c.com");
  assert.equal(await unreadFeedbackCount(db), 2);
  // Leído / no leído
  await markFeedbackRead(db, list[1].id, true);
  assert.equal(await unreadFeedbackCount(db), 1);
  assert.equal((await listFeedbackForAdmin(db, { unreadOnly: true })).length, 1);
  await markFeedbackRead(db, list[1].id, false);
  assert.equal(await unreadFeedbackCount(db), 2);
  // Límite por día
  for (let i = 1; i < FEEDBACK_PER_DAY; i++) {
    assert.equal(
      (
        await sendFeedback(db, {
          userId: a,
          body: `idea ${i}`,
          now: new Date(t0.getTime() + i * 60_000),
        })
      ).ok,
      true,
    );
  }
  assert.deepEqual(
    await sendFeedback(db, { userId: a, body: "una más", now: new Date(t0.getTime() + 3_600_000) }),
    { ok: false, reason: "rate" },
  );
  assert.equal(
    (
      await sendFeedback(db, {
        userId: a,
        body: "al día siguiente",
        now: new Date(t0.getTime() + 25 * 3_600_000),
      })
    ).ok,
    true,
    "al día siguiente se puede de nuevo",
  );
  // Descargar mis datos y borrar cuenta
  const exp = (await buildUserExport(db, a)) as { comentariosAlEquipo: { comentario: string }[] };
  assert.equal(exp.comentariosAlEquipo[0].comentario, "Me encanta la mascota");
  await deleteAccount(db, storage, { userId: a, confirm: CONFIRM_WORD });
  list = await listFeedbackForAdmin(db, {});
  assert.deepEqual(
    list.map((r) => r.name),
    ["Gala"],
    "Borrar mi cuenta borra sus comentarios",
  );
  console.log("OK: Ayúdanos a mejorar");
}

/* ───────────── Desactivar / reactivar una cuenta (admin) ───────────── */
{
  const { isDisabledGoogleId, isDisabledUser, setAccountDisabled } =
    await import("../src/lib/account-status");
  const { listUsersForAdmin } = await import("../src/lib/admin-users");
  const pair = await makeCouple("Dino", "Elsa");
  await db.insert(schema.pushSubscriptions).values({
    userId: pair.x,
    endpoint: "https://push.example/desactivar",
    p256dh: "p".repeat(20),
    auth: "a".repeat(16),
  });
  assert.ok(await getFlowState(db, pair.x), "activa: entra");
  assert.equal(await setAccountDisabled(db, pair.x, true), true);
  assert.equal(
    await setAccountDisabled(db, pair.x, true),
    false,
    "desactivar dos veces no cambia nada",
  );
  assert.equal(await getFlowState(db, pair.x), null, "desactivada: no entra a ninguna pantalla");
  assert.equal(await isDisabledUser(db, pair.x), true);
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, pair.x));
  assert.equal(await isDisabledGoogleId(db, u.googleId!), true, "el login con Google la reconoce");
  assert.equal(
    (
      await db
        .select()
        .from(schema.pushSubscriptions)
        .where(eq(schema.pushSubscriptions.userId, pair.x))
    ).length,
    0,
    "no le llegan avisos",
  );
  // No se borra nada: su pareja y su espacio siguen igual
  const elsa = await getFlowState(db, pair.y);
  assert.equal(elsa?.couple?.status, "active", "el espacio sigue activo");
  assert.equal(elsa?.partner?.name, "Dino");
  const row = (await listUsersForAdmin(db, { q: "Dino" }))[0];
  assert.ok(row.disabledAt, "el admin la ve desactivada");
  // Reactivar
  assert.equal(await setAccountDisabled(db, pair.x, false), true);
  assert.equal(await isDisabledUser(db, pair.x), false);
  assert.ok(await getFlowState(db, pair.x), "reactivada: vuelve a entrar");
  assert.equal(
    await setAccountDisabled(db, pair.x, false),
    false,
    "reactivar una activa no cambia nada",
  );
  // Una cuenta borrada no se puede desactivar
  await deleteAccount(db, storage, { userId: pair.y, confirm: CONFIRM_WORD });
  assert.equal(await setAccountDisabled(db, pair.y, true), false);
  console.log("OK: desactivar y reactivar cuentas");
}
