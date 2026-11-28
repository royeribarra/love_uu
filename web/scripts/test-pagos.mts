/** Pruebas de pagos con Yape, Plus y créditos (sección 5). Uso: npm test */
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
import { isAdminEmail } from "../src/lib/admin";
import { FREE_QUOTA_BYTES, PLUS_QUOTA_BYTES, quotaBytes } from "../src/lib/photos";
import {
  addMonthsTs,
  approvePayment,
  createPayment,
  creditBalance,
  getPlus,
  grantMonthlyGift,
  latestPayments,
  listPaymentsForAdmin,
  normalizeOperationCode,
  paymentsToCsv,
  rejectPayment,
} from "../src/lib/payments";
import { MAX_PENDING_PAYMENTS, MONTHLY_GIFT_CREDITS, PRODUCTS, soles } from "../src/lib/shop";
import { testDb } from "./testdb.mjs";

const db = await testDb();

async function makeCouple(a: string, b: string) {
  const mk = async (n: string) => {
    const id = await upsertGoogleUser(db, { googleId: "g-" + n, email: `${n}@x.com`, name: n });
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
const admin = await upsertGoogleUser(db, {
  googleId: "g-admin",
  email: "admin@x.com",
  name: "Admin",
});
const pay = (
  product: keyof typeof PRODUCTS,
  code: string,
  extra: { userId?: string; yapeName?: string } = {},
) =>
  createPayment(db, {
    coupleId,
    userId: extra.userId ?? luis,
    product,
    operationCode: code,
    yapeName: extra.yapeName,
  });

/* ───────────── Precios ───────────── */
assert.equal(soles(PRODUCTS.plus_monthly.cents), "S/ 11.90");
assert.equal(soles(PRODUCTS.plus_yearly.cents), "S/ 99.90");
assert.equal(soles(PRODUCTS.credits_100.cents), "S/ 4.90");
assert.equal(soles(PRODUCTS.credits_250.cents), "S/ 9.90");
assert.equal(soles(PRODUCTS.credits_600.cents), "S/ 19.90");
assert.equal(Math.round((1 - 9990 / (1190 * 12)) * 100), 30, "el año ahorra 30 %");

/* ───────────── Código de operación ───────────── */
assert.equal(normalizeOperationCode(" 123 456-78 "), "12345678");
assert.equal(normalizeOperationCode("ab"), null, "muy corto");
assert.equal(normalizeOperationCode("1234567890123456789012"), null, "muy largo");
assert.equal(normalizeOperationCode("12345; drop table"), null, "símbolos no");
assert.equal(normalizeOperationCode(""), null);

/* ───────────── Avisar un pago ───────────── */
assert.deepEqual(await pay("plus_monthly", "??"), { ok: false, reason: "code" });
assert.deepEqual(await pay("plus_monthly", "12345678", { yapeName: "x".repeat(61) }), {
  ok: false,
  reason: "name",
});
const p1 = await pay("plus_monthly", "12345678", { yapeName: "  Luis Pérez  " });
assert.ok(p1.ok);
const first = (await latestPayments(db, coupleId, 1))[0];
assert.equal(first.amountCents, 1190, "guarda el precio de ese momento");
assert.equal(first.yapeName, "Luis Pérez");
assert.equal(first.status, "pending");
assert.deepEqual(
  await pay("credits_100", "1234 5678"),
  { ok: false, reason: "duplicate" },
  "mismo número, aunque cambie el formato",
);
assert.deepEqual(await pay("credits_100", "ABCD1234", { userId: ana }), {
  ok: true,
  id: (await latestPayments(db, coupleId, 1))[0].id,
});
const dupLower = await pay("credits_100", "abcd1234");
assert.deepEqual(
  dupLower,
  { ok: false, reason: "duplicate" },
  "mayúsculas y minúsculas cuentan igual",
);

// límite de pagos sin revisar por pareja
for (let i = 0; i < MAX_PENDING_PAYMENTS - 2; i++)
  assert.ok((await pay("credits_100", `X000000${i}`)).ok);
assert.deepEqual(await pay("credits_100", "ZZZZ9999"), { ok: false, reason: "too-many" });

/* ───────────── Aprobar: Plus mensual ───────────── */
const now = new Date("2026-11-28T15:00:00Z");
assert.deepEqual(await getPlus(db, coupleId, now), { active: false, until: null });
assert.equal(await quotaBytes(db, coupleId, now), FREE_QUOTA_BYTES);
assert.deepEqual(await grantMonthlyGift(db, coupleId, now), false, "sin Plus no hay regalo");

const pid = first.id;
const ap = await approvePayment(db, { paymentId: pid, adminId: admin, now });
assert.ok(ap.ok && !ap.already);
let plus = await getPlus(db, coupleId, now);
assert.equal(plus.active, true);
assert.equal(plus.until?.toISOString(), "2026-12-28T15:00:00.000Z", "un mes exacto");
assert.equal(await quotaBytes(db, coupleId, now), PLUS_QUOTA_BYTES, "Plus da 50 GB");
assert.equal(await creditBalance(db, coupleId), MONTHLY_GIFT_CREDITS, "primer regalo de 50");
const stored = (await db.select().from(schema.payments).where(eq(schema.payments.id, pid)))[0];
assert.equal(stored.status, "approved");
assert.equal(stored.reviewedBy, admin);

// aprobar otra vez no duplica nada
const again = await approvePayment(db, { paymentId: pid, adminId: admin, now });
assert.ok(again.ok && again.already);
assert.equal((await db.select().from(schema.subscriptions)).length, 1, "un solo período");
assert.equal(await creditBalance(db, coupleId), MONTHLY_GIFT_CREDITS);
// dos aprobaciones a la vez: una sola gana
const [p2] = await Promise.all([pay("credits_250", "CONC0001")]);
assert.ok(p2.ok);
const racers = await Promise.all([
  approvePayment(db, { paymentId: p2.ok ? p2.id : "", adminId: admin, now }),
  approvePayment(db, { paymentId: p2.ok ? p2.id : "", adminId: admin, now }),
]);
assert.equal(racers.filter((r) => r.ok && !r.already).length, 1, "solo uno aprueba de verdad");
assert.equal(
  await creditBalance(db, coupleId),
  MONTHLY_GIFT_CREDITS + 250,
  "los 250 se suman una sola vez",
);

/* ───────────── Regalo mensual ───────────── */
assert.equal(await grantMonthlyGift(db, coupleId, now), false, "ya se regaló este mes");
const nextMonth = new Date("2026-12-10T15:00:00Z");
assert.equal(
  await grantMonthlyGift(db, coupleId, nextMonth),
  true,
  "al mes siguiente, otro regalo",
);
assert.equal(await grantMonthlyGift(db, coupleId, nextMonth), false);
assert.equal(await creditBalance(db, coupleId), MONTHLY_GIFT_CREDITS * 2 + 250);
const afterEnd = new Date("2027-01-15T00:00:00Z");
assert.equal((await getPlus(db, coupleId, afterEnd)).active, false, "vence al terminar el período");
assert.equal(await grantMonthlyGift(db, coupleId, afterEnd), false, "vencido: sin regalo");
assert.equal(await quotaBytes(db, coupleId, afterEnd), FREE_QUOTA_BYTES, "y vuelven los 100 MB");

/* ───────────── Pagar antes de que venza: se suma al final ───────────── */
await db
  .update(schema.payments)
  .set({ status: "approved" })
  .where(eq(schema.payments.status, "pending")); // limpia pendientes
const y = await pay("plus_yearly", "YEAR0001");
assert.ok(y.ok);
await approvePayment(db, {
  paymentId: y.ok ? y.id : "",
  adminId: admin,
  now: new Date("2026-12-20T00:00:00Z"),
});
plus = await getPlus(db, coupleId, new Date("2026-12-20T00:00:00Z"));
assert.equal(
  plus.until?.toISOString(),
  "2027-12-28T15:00:00.000Z",
  "empieza donde terminaba el anterior",
);
const periods = await db.select().from(schema.subscriptions);
assert.equal(periods.length, 2);
assert.equal(
  periods.find((p) => p.tier === "yearly")?.startsAt.toISOString(),
  "2026-12-28T15:00:00.000Z",
);

// meses con distinto largo
assert.equal(
  addMonthsTs(new Date("2026-01-31T10:00:00Z"), 1).toISOString(),
  "2026-02-28T10:00:00.000Z",
);
assert.equal(
  addMonthsTs(new Date("2024-01-31T10:00:00Z"), 1).toISOString(),
  "2024-02-29T10:00:00.000Z",
  "bisiesto",
);
assert.equal(
  addMonthsTs(new Date("2026-11-30T10:00:00Z"), 3).toISOString(),
  "2027-02-28T10:00:00.000Z",
);
assert.equal(
  addMonthsTs(new Date("2026-06-15T10:00:00Z"), 12).toISOString(),
  "2027-06-15T10:00:00.000Z",
);

/* ───────────── Rechazar ───────────── */
const r = await pay("credits_600", "REJ00001");
assert.ok(r.ok);
const rid = r.ok ? r.id : "";
const rj = await rejectPayment(db, {
  paymentId: rid,
  adminId: admin,
  reason: "No encontré el pago",
  now,
});
assert.ok(rj.ok);
assert.equal(
  await creditBalance(db, coupleId),
  MONTHLY_GIFT_CREDITS * 2 + 250,
  "rechazar no da créditos",
);
assert.deepEqual(await approvePayment(db, { paymentId: rid, adminId: admin }), {
  ok: false,
  reason: "rejected",
});
assert.deepEqual(await rejectPayment(db, { paymentId: rid, adminId: admin, reason: "x" }), {
  ok: false,
  reason: "rejected",
});
assert.deepEqual(
  await rejectPayment(db, { paymentId: pid, adminId: admin, reason: "x" }),
  { ok: false, reason: "approved" },
  "uno aprobado no se rechaza",
);
assert.deepEqual(
  await approvePayment(db, { paymentId: "00000000-0000-0000-0000-000000000000", adminId: admin }),
  { ok: false, reason: "not-found" },
);
// tras un rechazo se puede volver a mandar el mismo número (por si se equivocó al escribirlo)
assert.ok((await pay("credits_600", "REJ00001")).ok, "número liberado tras el rechazo");

/* ───────────── Lista para el panel y Excel ───────────── */
await pay("credits_100", '=HYPERLINK("http://malo")', { yapeName: "=cmd" }).catch(() => {});
const evil = await pay("credits_100", "EVIL0001", { yapeName: '=1+1; "hola"' });
assert.ok(evil.ok);
const all = await listPaymentsForAdmin(db);
const pending = await listPaymentsForAdmin(db, { statuses: ["pending"] });
assert.ok(all.length > pending.length);
assert.ok(pending.every((p) => p.status === "pending"));
assert.equal(all[0].coupleNames, "Ana y Luis");
const csv = paymentsToCsv(all);
assert.ok(csv.startsWith('\uFEFF"Fecha"'), "BOM y encabezado");
assert.ok(
  csv.includes('"\'=1+1; ""hola"""'),
  "las fórmulas se neutralizan y las comillas se escapan",
);
assert.ok(!csv.includes(',"=1+1'), "ninguna celda empieza con =");
assert.ok(csv.includes('"Aprobado"') && csv.includes('"Rechazado"') && csv.includes('"Pendiente"'));
assert.ok(csv.includes('"99.90"') && csv.includes('"11.90"'));

/* ───────────── Quién es admin ───────────── */
process.env.ADMIN_EMAILS = "admin@x.com, Otra@Mail.com ";
assert.equal(isAdminEmail("admin@x.com"), true);
assert.equal(isAdminEmail("OTRA@mail.com"), true, "sin importar mayúsculas");
assert.equal(isAdminEmail("luis@x.com"), false);
assert.equal(isAdminEmail(null), false);
assert.equal(isAdminEmail(""), false);
process.env.ADMIN_EMAILS = "";
assert.equal(isAdminEmail("admin@x.com"), false, "sin lista nadie es admin");

console.log("OK: pagos, Plus y créditos");
