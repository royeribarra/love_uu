import { and, desc, eq, gt, inArray, isNull, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { coupleMembers, creditLedger, payments, subscriptions, users } from "@/db/schema";
import { todayLima } from "@/lib/dates";
import { MAX_PENDING_PAYMENTS, MONTHLY_GIFT_CREDITS, PRODUCTS, type ProductId } from "@/lib/shop";

/* ───────────── Datos que escribe la persona ───────────── */

/** "123 456-78" -> "12345678". Solo letras y números, de 4 a 20. */
export function normalizeOperationCode(raw: string): string | null {
  const code = raw.replace(/[\s-]/g, "");
  return /^[A-Za-z0-9]{4,20}$/.test(code) ? code : null;
}

function isUniqueViolation(e: unknown): boolean {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
}

/** Suma meses de calendario (31 ene + 1 mes = 28 feb). */
export function addMonthsTs(d: Date, n: number): Date {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + n;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(
    Date.UTC(
      y,
      m,
      Math.min(d.getUTCDate(), last),
      d.getUTCHours(),
      d.getUTCMinutes(),
      d.getUTCSeconds(),
    ),
  );
}

/* ───────────── Avisar un pago ───────────── */

export type CreatePaymentResult =
  { ok: true; id: string } | { ok: false; reason: "code" | "name" | "duplicate" | "too-many" };

export async function createPayment(
  db: Db,
  input: {
    coupleId: string;
    userId: string;
    product: ProductId;
    operationCode: string;
    yapeName?: string;
  },
): Promise<CreatePaymentResult> {
  const code = normalizeOperationCode(input.operationCode);
  if (!code) return { ok: false, reason: "code" };
  const yapeName = (input.yapeName ?? "").trim();
  if (yapeName.length > 60) return { ok: false, reason: "name" };

  const [pending] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(payments)
    .where(and(eq(payments.coupleId, input.coupleId), eq(payments.status, "pending")));
  if ((pending?.n ?? 0) >= MAX_PENDING_PAYMENTS) return { ok: false, reason: "too-many" };

  try {
    const [row] = await db
      .insert(payments)
      .values({
        coupleId: input.coupleId,
        userId: input.userId,
        product: input.product,
        amountCents: PRODUCTS[input.product].cents,
        operationCode: code,
        yapeName: yapeName || null,
      })
      .returning({ id: payments.id });
    return { ok: true, id: row.id };
  } catch (e) {
    if (isUniqueViolation(e)) return { ok: false, reason: "duplicate" };
    throw e;
  }
}

/* ───────────── Estado de Plus y créditos ───────────── */

export async function getPlus(db: Db, coupleId: string, now: Date = new Date()) {
  const [row] = await db
    .select({
      until: sql<Date | null>`max(${subscriptions.currentPeriodEnd})`.mapWith((v) =>
        v ? new Date(v) : null,
      ),
    })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.coupleId, coupleId),
        eq(subscriptions.status, "active"),
        gt(subscriptions.currentPeriodEnd, now),
      ),
    );
  const until = row?.until ?? null;
  return { active: until !== null, until };
}

export async function creditBalance(db: Db, coupleId: string): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`coalesce(sum(${creditLedger.amount}), 0)::int` })
    .from(creditLedger)
    .where(eq(creditLedger.coupleId, coupleId));
  return row?.n ?? 0;
}

/** Regalo de 50 créditos por mes para quienes tienen Plus. Se pide cuantas veces haga falta. */
export async function grantMonthlyGift(
  db: Db,
  coupleId: string,
  now: Date = new Date(),
): Promise<boolean> {
  if (!(await getPlus(db, coupleId, now)).active) return false;
  const month = todayLima(now).slice(0, 7);
  const res = await db
    .insert(creditLedger)
    .values({
      coupleId,
      amount: MONTHLY_GIFT_CREDITS,
      reason: "monthly_gift",
      refKey: `gift:${coupleId}:${month}`,
    })
    .onConflictDoNothing()
    .returning({ id: creditLedger.id });
  return res.length > 0;
}

/* ───────────── Revisar (admin) ───────────── */

type PaymentRow = typeof payments.$inferSelect;

/** Aplica lo que se compró. Se puede repetir sin duplicar nada (cada efecto tiene su clave). */
async function applyPayment(db: Db, p: PaymentRow, now: Date): Promise<void> {
  const product = PRODUCTS[p.product];
  if (product.kind === "plus") {
    // Si ya tienen Plus, el nuevo período empieza cuando termina el actual.
    const current = await getPlus(db, p.coupleId, now);
    const start = current.until && current.until > now ? current.until : now;
    await db
      .insert(subscriptions)
      .values({
        coupleId: p.coupleId,
        payerUserId: p.userId,
        tier: product.tier,
        status: "active",
        paymentId: p.id,
        startsAt: start,
        currentPeriodEnd: addMonthsTs(start, product.months),
      })
      .onConflictDoNothing();
    await grantMonthlyGift(db, p.coupleId, now);
  } else {
    await db
      .insert(creditLedger)
      .values({
        coupleId: p.coupleId,
        userId: p.userId,
        amount: product.credits,
        reason: "purchase",
        refKey: `payment:${p.id}`,
      })
      .onConflictDoNothing();
  }
}

export type ReviewResult =
  | { ok: true; payment: PaymentRow; already: boolean }
  | { ok: false; reason: "not-found" | "rejected" | "approved" };

export async function approvePayment(
  db: Db,
  input: { paymentId: string; adminId: string; now?: Date },
): Promise<ReviewResult> {
  const now = input.now ?? new Date();
  // El primero que llega lo toma; el segundo clic no hace nada.
  const [claimed] = await db
    .update(payments)
    .set({ status: "approved", reviewedBy: input.adminId, reviewedAt: now, rejectReason: null })
    .where(and(eq(payments.id, input.paymentId), eq(payments.status, "pending")))
    .returning();
  if (claimed) {
    await applyPayment(db, claimed, now);
    return { ok: true, payment: claimed, already: false };
  }
  const [existing] = await db
    .select()
    .from(payments)
    .where(eq(payments.id, input.paymentId))
    .limit(1);
  if (!existing) return { ok: false, reason: "not-found" };
  if (existing.status === "rejected") return { ok: false, reason: "rejected" };
  await applyPayment(db, existing, now); // por si una aprobación anterior quedó a medias
  return { ok: true, payment: existing, already: true };
}

export async function rejectPayment(
  db: Db,
  input: { paymentId: string; adminId: string; reason: string; now?: Date },
): Promise<ReviewResult> {
  const [row] = await db
    .update(payments)
    .set({
      status: "rejected",
      reviewedBy: input.adminId,
      reviewedAt: input.now ?? new Date(),
      rejectReason: input.reason.trim().slice(0, 200) || "No pudimos verificar el pago",
    })
    .where(and(eq(payments.id, input.paymentId), eq(payments.status, "pending")))
    .returning();
  if (row) return { ok: true, payment: row, already: false };
  const [existing] = await db
    .select()
    .from(payments)
    .where(eq(payments.id, input.paymentId))
    .limit(1);
  if (!existing) return { ok: false, reason: "not-found" };
  return { ok: false, reason: existing.status === "approved" ? "approved" : "rejected" };
}

/* ───────────── Listas ───────────── */

export async function latestPayments(db: Db, coupleId: string, limit = 5) {
  return db
    .select()
    .from(payments)
    .where(eq(payments.coupleId, coupleId))
    .orderBy(desc(payments.createdAt))
    .limit(limit);
}

export type AdminPaymentRow = {
  id: string;
  createdAt: Date;
  status: "pending" | "approved" | "rejected";
  product: ProductId;
  amountCents: number;
  operationCode: string;
  yapeName: string | null;
  rejectReason: string | null;
  payerName: string;
  payerEmail: string | null;
  coupleNames: string;
};

export async function listPaymentsForAdmin(
  db: Db,
  opts: { statuses?: ("pending" | "approved" | "rejected")[]; limit?: number } = {},
): Promise<AdminPaymentRow[]> {
  const rows = await db
    .select({
      id: payments.id,
      createdAt: payments.createdAt,
      status: payments.status,
      product: payments.product,
      amountCents: payments.amountCents,
      operationCode: payments.operationCode,
      yapeName: payments.yapeName,
      rejectReason: payments.rejectReason,
      payerName: users.name,
      payerEmail: users.email,
      coupleId: payments.coupleId,
    })
    .from(payments)
    .innerJoin(users, eq(users.id, payments.userId))
    .where(opts.statuses ? inArray(payments.status, opts.statuses) : undefined)
    .orderBy(desc(payments.createdAt))
    .limit(opts.limit ?? 200);

  const coupleIds = [...new Set(rows.map((r) => r.coupleId))];
  const members = coupleIds.length
    ? await db
        .select({ coupleId: coupleMembers.coupleId, name: users.name })
        .from(coupleMembers)
        .innerJoin(users, eq(users.id, coupleMembers.userId))
        .where(and(inArray(coupleMembers.coupleId, coupleIds), isNull(coupleMembers.leftAt)))
    : [];
  const namesByCouple = new Map<string, string[]>();
  for (const m of members)
    namesByCouple.set(m.coupleId, [...(namesByCouple.get(m.coupleId) ?? []), m.name]);

  return rows.map(({ coupleId, ...r }) => ({
    ...r,
    coupleNames: (namesByCouple.get(coupleId) ?? []).sort().join(" y "),
  }));
}

/* ───────────── Excel ───────────── */

/** Evita que una celda que empieza con = + - @ se ejecute como fórmula al abrir en Excel. */
function csvCell(value: string | number | null): string {
  let s = value === null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function paymentsToCsv(rows: AdminPaymentRow[]): string {
  const head = [
    "Fecha",
    "Estado",
    "Producto",
    "Monto (S/)",
    "Operación",
    "Nombre en Yape",
    "Pareja",
    "Quién pagó",
    "Correo",
    "Motivo de rechazo",
  ];
  const status = { pending: "Pendiente", approved: "Aprobado", rejected: "Rechazado" } as const;
  const lines = rows.map((r) =>
    [
      r.createdAt.toISOString().replace("T", " ").slice(0, 16),
      status[r.status],
      PRODUCTS[r.product].label,
      (r.amountCents / 100).toFixed(2),
      r.operationCode,
      r.yapeName,
      r.coupleNames,
      r.payerName,
      r.payerEmail,
      r.rejectReason,
    ]
      .map(csvCell)
      .join(","),
  );
  // BOM para que Excel lea bien las tildes.
  return "\uFEFF" + [head.map(csvCell).join(","), ...lines].join("\r\n");
}
