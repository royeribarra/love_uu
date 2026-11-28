/** Pruebas de avisos push y recordatorio de la pregunta (envío simulado). Uso: npm test */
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
import { answerQuestion } from "../src/lib/question";
import { runQuestionReminders } from "../src/lib/reminders";
import { updateSettings } from "../src/lib/settings";
import { testDb } from "./testdb.mjs";

const db = await testDb();

// Envío simulado: guarda lo que se mandaría y permite forzar errores por endpoint.
const calls: { endpoint: string; payload: Record<string, unknown> }[] = [];
const failWith = new Map<string, number>();
const fake = async (sub: { endpoint: string }, data: string) => {
  const code = failWith.get(sub.endpoint);
  if (code) throw Object.assign(new Error("push error"), { statusCode: code });
  calls.push({ endpoint: sub.endpoint, payload: JSON.parse(data) });
};
const { removeSubscription, saveSubscription, sendToPartner, sendToUser } =
  await import("../src/lib/push");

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
  await joinCouple(db, y, (await getFlowState(db, x))!.couple!.inviteCode);
  await createPet(db, coupleId, "dog", "Pancho");
  return { x, y, coupleId };
}
const sub = (n: string) => ({
  endpoint: `https://push.example/${n}`,
  keys: { p256dh: "p".repeat(20), auth: "a".repeat(20) },
});

const { x: luis, y: ana, coupleId } = await makeCouple("Luis", "Ana");

/* suscripciones */
await saveSubscription(db, ana, sub("ana-cel"));
await saveSubscription(db, ana, sub("ana-cel")); // mismo endpoint: no duplica
await saveSubscription(db, ana, sub("ana-pc"));
assert.equal((await db.select().from(schema.pushSubscriptions)).length, 2);
await saveSubscription(db, luis, sub("ana-pc")); // el endpoint pasa a otra persona
assert.equal(
  (
    await db
      .select()
      .from(schema.pushSubscriptions)
      .where(eq(schema.pushSubscriptions.endpoint, "https://push.example/ana-pc"))
  )[0].userId,
  luis,
);
await saveSubscription(db, ana, sub("ana-pc")); // vuelve a Ana
await removeSubscription(db, luis, "https://push.example/ana-cel"); // Luis no puede borrar la de Ana
assert.equal((await db.select().from(schema.pushSubscriptions)).length, 2);

/* envío */
const payload = { title: "Ana", body: "Te envió «Toque»", url: "/zumbido", skipIfVisible: true };
assert.equal(
  await sendToUser(db, ana, payload, { send: fake }),
  2,
  "a los dos dispositivos de Ana",
);
assert.deepEqual(calls.map((c) => c.endpoint).sort(), [
  "https://push.example/ana-cel",
  "https://push.example/ana-pc",
]);
assert.equal(calls[0].payload.body, "Te envió «Toque»");
assert.equal("quiet" in calls[0].payload, false, "`quiet` no viaja al dispositivo");
calls.length = 0;
assert.equal(
  await sendToPartner(db, coupleId, luis, payload, { send: fake }),
  2,
  "la pareja de Luis es Ana",
);
assert.equal(
  await sendToPartner(db, coupleId, ana, payload, { send: fake }),
  0,
  "Luis no tiene dispositivos",
);

// un dispositivo caído (410) se borra; uno con error temporal se conserva
failWith.set("https://push.example/ana-cel", 410);
failWith.set("https://push.example/ana-pc", 500);
calls.length = 0;
assert.equal(await sendToUser(db, ana, payload, { send: fake }), 0);
const left = (await db.select().from(schema.pushSubscriptions)).map((r) => r.endpoint);
assert.deepEqual(left, ["https://push.example/ana-pc"], "solo se borra el 410");
failWith.clear();

// avisos "quiet" respetan No molestar (Lima 23:00 a 07:00 por defecto)
const midnight = new Date(Date.UTC(2026, 10, 28, 5, 0)); // 00:00 en Lima
calls.length = 0;
assert.equal(
  await sendToUser(db, ana, { ...payload, quiet: true }, { send: fake, now: midnight }),
  0,
  "de madrugada no avisa",
);
assert.equal(
  await sendToUser(db, ana, payload, { send: fake, now: midnight }),
  1,
  "sin `quiet` sí (el zumbido ya se validó antes)",
);

/* recordatorio de la pregunta */
const lima = (h: number, m = 0) => new Date(Date.UTC(2026, 10, 28, h + 5, m)); // 28 nov, hora Lima
const sent: string[] = [];
const send = async (userId: string) => {
  sent.push(userId);
  return 1;
};
const run = (now: Date) => runQuestionReminders(db, send, now);

assert.deepEqual(await run(lima(19, 59)), { checked: 1, sent: 0 }, "antes de las 20:00 no manda");
// Luis no tiene el aviso activado hasta que se suscriba; Ana sí.
assert.deepEqual(sent, []);
assert.deepEqual(await run(lima(20, 0)), { checked: 1, sent: 1 });
assert.deepEqual(sent, [ana], "solo Ana: Luis no tiene dispositivos");
assert.deepEqual(await run(lima(20, 30)), { checked: 0, sent: 0 }, "no se repite el mismo día");

// al día siguiente vuelve; fuera de ventana no manda; si ya respondió, tampoco
const next = (h: number) => new Date(lima(h).getTime() + 86_400_000);
await updateSettings(db, ana, { questionTime: "21:00" });
assert.equal((await run(next(20))).sent, 0, "con hora 21:00 a las 20:00 aún no");
assert.equal((await run(next(21))).sent, 1);
const day3 = (h: number, m = 0) => new Date(lima(h, m).getTime() + 2 * 86_400_000);
assert.equal((await run(day3(1))).sent, 0, "de madrugada (04:00+ de la ventana) no");
assert.equal((await run(day3(21, 59))).sent, 1);

// quien ya respondió hoy no recibe el recordatorio
const day4 = (h: number) => new Date(lima(h).getTime() + 3 * 86_400_000);
await answerQuestion(db, { coupleId, userId: ana, today: "2026-12-01", body: "ya" });
assert.equal((await run(day4(21))).sent, 0, "ya respondió");

// No molestar: si la hora elegida cae dentro, espera
await db
  .update(schema.userSettings)
  .set({ lastQuestionPushOn: null, dndStart: "20:00", dndEnd: "23:00" })
  .where(eq(schema.userSettings.userId, ana));
await db.delete(schema.answers);
assert.equal((await run(day4(21))).sent, 0, "dentro de No molestar no manda");
await updateSettings(db, ana, { dndStart: "00:00", dndEnd: "00:00" });
assert.equal((await run(day4(21))).sent, 1, "al salir de No molestar sí");

console.log("OK: recordatorios");
