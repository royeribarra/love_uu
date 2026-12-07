/** Pruebas de vinculación y zumbidos contra Postgres en memoria (PGlite). Uso: npm test */
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";
import {
  acceptRules,
  createCouple,
  createPet,
  formatCode,
  getFlowState,
  getInvitePreview,
  joinCouple,
  nextPath,
  normalizeCode,
  renewInvite,
  updateProfile,
  upsertGoogleUser,
} from "../src/lib/couple";
import { ageOn, coupleCounter, daysBetween, inQuietHours } from "../src/lib/dates";
import { MAX_CONSECUTIVE, buzzesSince, getBuzzState, sendBuzz } from "../src/lib/buzz";
import { testDb } from "./testdb.mjs";

const db = await testDb();
const mk = (n: string) =>
  upsertGoogleUser(db, { googleId: "g-" + n, email: n + "@x.com", name: n });
const flow = async (id: string) => (await getFlowState(db, id))!;

// usuario
const luis = await mk("Luis");
assert.equal(await mk("Luis"), luis, "upsert es idempotente");
assert.equal(nextPath(await flow(luis)), "/perfil");
await updateProfile(db, luis, { name: "Luis", birthDate: "2003-03-14" });
assert.equal(nextPath(await flow(luis)), "/perfil", "sin espacio vuelve a perfil");

// crear espacio
const coupleId = await createCouple(db, luis, "2026-03-25");
let s = await flow(luis);
assert.equal(s.couple?.status, "pending");
assert.equal(nextPath(s), "/vinculacion");
const code = s.couple!.inviteCode;
assert.match(code, /^[A-HJKMNP-Z2-9]{6}$/);
assert.equal(normalizeCode(formatCode(code).toLowerCase()), code);
await assert.rejects(() => createCouple(db, luis, "2026-03-25"), "una persona, un espacio");
assert.equal((await db.select().from(schema.couples)).length, 1, "no deja espacios huérfanos");

// invitación
assert.equal((await getInvitePreview(db, code))?.inviterName, "Luis");
assert.equal(await getInvitePreview(db, "ZZZZZZ"), null);
const ana = await mk("Ana");
assert.deepEqual(await joinCouple(db, ana, "ZZZZZZ"), { ok: false, reason: "invalid" });

// Luis acepta primero: sigue pendiente (falta Ana)
await acceptRules(db, luis, coupleId);
s = await flow(luis);
assert.equal(s.couple?.status, "pending");
assert.equal(nextPath(s), "/mascota", "no se queda esperando: elige la mascota");
// con mascota entra al inicio aunque su pareja aún no se una
await createPet(db, coupleId, "dog", "Pancho");
s = await flow(luis);
assert.equal(s.couple?.status, "pending");
assert.equal(nextPath(s), "/inicio", "sin bloqueo mientras espera");

// Ana se une: acepta reglas al unirse y el espacio se activa
assert.deepEqual(await joinCouple(db, ana, formatCode(code)), { ok: true, coupleId });
assert.deepEqual(await joinCouple(db, ana, code), { ok: true, coupleId }, "repetir no falla");
s = await flow(luis);
assert.equal(s.couple?.status, "active");
assert.equal(s.partner?.name, "Ana");
assert.equal(nextPath(s), "/inicio", "la mascota elegida mientras esperaba se conserva");
// un tercero no entra; el código ya no sirve
const tercero = await mk("Tercero");
assert.deepEqual(await joinCouple(db, tercero, code), { ok: false, reason: "invalid" });

// mascota
await createPet(db, coupleId, "cat", "Michi"); // segunda vez se ignora
assert.equal((await flow(ana)).pet?.name, "Pancho");
s = await flow(ana);
assert.equal(nextPath(s), "/perfil", "sin cumpleaños falta el perfil");
await updateProfile(db, ana, { name: "Ana", birthDate: "2004-01-02" });
s = await flow(ana);
assert.equal(s.pet?.name, "Pancho");
assert.equal(nextPath(s), "/inicio");

// límite de 2, expiración y "ocupado" con otro espacio pendiente
const a = await mk("A"),
  b = await mk("B"),
  c = await mk("C"),
  d = await mk("D");
const c1 = await createCouple(db, a, "2026-01-01");
const code1 = (await flow(a)).couple!.inviteCode;
assert.equal((await joinCouple(db, b, code1)).ok, true);
// c1 sigue 'pending' si A no aceptó: C intenta y no cabe
assert.deepEqual(await joinCouple(db, c, code1), { ok: false, reason: "full" });
const c2 = await createCouple(db, d, "2026-01-01");
const code2 = (await flow(d)).couple!.inviteCode;
assert.deepEqual(await joinCouple(db, b, code2), { ok: false, reason: "busy" });
// E creó su propio espacio pero nadie se unió: puede usar el código de H y su espacio vacío se borra
const h = await mk("H");
const hSpace = await createCouple(db, h, "2026-01-01");
const codeH = (await flow(h)).couple!.inviteCode;
const e = await mk("E");
const eSpace = await createCouple(db, e, "2026-01-01");
await acceptRules(db, e, eSpace);
await createPet(db, eSpace, "cat", "Michi");
assert.deepEqual(await joinCouple(db, e, codeH), { ok: true, coupleId: hSpace });
assert.equal(
  (await db.select().from(schema.couples).where(eq(schema.couples.id, eSpace))).length,
  0,
  "el espacio vacío de E ya no existe",
);
assert.equal((await flow(e)).couple?.id, hSpace);
assert.equal((await flow(h)).partner?.name, "E");
// con un código inválido no se pierde el espacio propio
const f = await mk("F");
const fSpace = await createCouple(db, f, "2026-01-01");
assert.deepEqual(await joinCouple(db, f, "ZZZZZZ"), { ok: false, reason: "invalid" });
assert.equal((await flow(f)).couple?.id, fSpace, "sigue con su espacio");
// H ya tiene pareja (E): su espacio no se puede descartar
const g = await mk("G");
const gSpace = await createCouple(db, g, "2026-01-01");
const codeG = (await flow(g)).couple!.inviteCode;
assert.deepEqual(await joinCouple(db, h, codeG), { ok: false, reason: "busy" });
void gSpace;
await db
  .update(schema.couples)
  .set({ inviteExpiresAt: new Date(Date.now() - 1000) })
  .where(eq(schema.couples.id, c2));
assert.deepEqual(await joinCouple(db, c, code2), { ok: false, reason: "expired" });
await renewInvite(db, c2);
assert.equal((await joinCouple(db, c, code2)).ok, true, "renovar la invitación la reactiva");
void c1;

// carrera: dos personas se unen a la vez a un espacio con 1 lugar libre
const [p, q, r] = await Promise.all([mk("P"), mk("Q"), mk("R")]);
await createCouple(db, p, "2026-01-01");
const code3 = (await flow(p)).couple!.inviteCode;
const res = await Promise.all([joinCouple(db, q, code3), joinCouple(db, r, code3)]);
assert.equal(res.filter((x) => x.ok).length, 1, "solo una persona cabe");

// fechas
assert.equal(daysBetween("2026-03-25", "2026-11-27"), 247);
assert.deepEqual(coupleCounter("2026-03-25", "2026-11-27"), {
  days: 247,
  nextMonthIndex: 9,
  daysToNext: 28,
});
assert.equal(coupleCounter("2026-01-31", "2026-02-27").daysToNext, 1, "31 ene + 1 mes = 28 feb");
assert.equal(ageOn("2008-06-15", "2026-06-14"), 17);
assert.equal(ageOn("2008-06-15", "2026-06-15"), 18);

// horario No molestar (23:00 a 07:00 en Lima = UTC-5)
const at = (utcHour: number) => new Date(Date.UTC(2026, 5, 10, utcHour, 0));
assert.equal(inQuietHours(at(4), "America/Lima", "23:00:00", "07:00:00"), true, "23:00 Lima");
assert.equal(inQuietHours(at(11), "America/Lima", "23:00:00", "07:00:00"), true, "06:00 Lima");
assert.equal(inQuietHours(at(12), "America/Lima", "23:00:00", "07:00:00"), false, "07:00 Lima");
assert.equal(inQuietHours(at(20), "America/Lima", "23:00:00", "07:00:00"), false, "15:00 Lima");
assert.equal(inQuietHours(at(20), "America/Lima", "13:00:00", "16:00:00"), true, "rango sin cruce");

// zumbidos entre Luis y Ana (espacio activo)
const day = at(20); // 15:00 en Lima
const before = new Date(Date.now() - 1000);
assert.deepEqual(await sendBuzz(db, { coupleId, senderId: luis, pattern: "toque", now: day }), {
  ok: true,
  left: 4,
});
assert.deepEqual(await sendBuzz(db, { coupleId, senderId: luis, pattern: "doble", now: day }), {
  ok: true,
  left: 3,
});
assert.equal((await getBuzzState(db, coupleId, luis)).left, 3);
assert.equal(
  (await getBuzzState(db, coupleId, ana)).last?.pattern,
  "doble",
  "Ana ve el último que recibió",
);
assert.equal((await buzzesSince(db, coupleId, ana, before)).length, 2);
assert.equal((await buzzesSince(db, coupleId, luis, before)).length, 0, "no me avisa de los míos");
for (let i = 0; i < 3; i++)
  await sendBuzz(db, { coupleId, senderId: luis, pattern: "toque", now: day });
assert.deepEqual(await sendBuzz(db, { coupleId, senderId: luis, pattern: "toque", now: day }), {
  ok: false,
  reason: "limit",
});
assert.equal((await getBuzzState(db, coupleId, luis)).left, 0);
// Ana responde: el contador de Luis se reinicia
assert.equal(
  (await sendBuzz(db, { coupleId, senderId: ana, pattern: "extrano", now: day })).ok,
  true,
);
assert.equal((await getBuzzState(db, coupleId, luis)).left, MAX_CONSECUTIVE);
// horario No molestar de quien recibe
assert.deepEqual(await sendBuzz(db, { coupleId, senderId: luis, pattern: "toque", now: at(5) }), {
  ok: false,
  reason: "quiet",
});
// Ana apaga los zumbidos
await db
  .update(schema.userSettings)
  .set({ receiveBuzz: false })
  .where(eq(schema.userSettings.userId, ana));
assert.deepEqual(await sendBuzz(db, { coupleId, senderId: luis, pattern: "toque", now: day }), {
  ok: false,
  reason: "off",
});
// sin pareja
const solo = await mk("Solo");
const soloCouple = await createCouple(db, solo, "2026-01-01");
assert.deepEqual(
  await sendBuzz(db, { coupleId: soloCouple, senderId: solo, pattern: "toque", now: day }),
  { ok: false, reason: "no-partner" },
);

console.log("OK: todas las pruebas pasaron");
