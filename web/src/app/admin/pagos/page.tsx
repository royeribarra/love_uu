import { approvePaymentAction, rejectPaymentAction } from "@/app/admin/acciones";
import { getDb } from "@/db";
import { listPaymentsForAdmin, type AdminPaymentRow } from "@/lib/payments";
import { requireAdmin } from "@/lib/session";
import { PRODUCTS, REJECT_REASONS, soles } from "@/lib/shop";

const STATUS = {
  pending: { label: "Pendiente", bg: "#F7D5DC" },
  approved: { label: "Aprobado", bg: "#DDEBD8" },
  rejected: { label: "Rechazado", bg: "#EAD6D2" },
} as const;

const when = (d: Date) =>
  new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(d);

function Card({ p }: { p: AdminPaymentRow }) {
  const st = STATUS[p.status];
  return (
    <div
      style={{
        background: "#FFFFFF",
        borderRadius: "18px",
        padding: "14px",
        display: "flex",
        flexDirection: "column",
        gap: "6px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
        <b>{PRODUCTS[p.product].label}</b>
        <span
          style={{
            background: st.bg,
            borderRadius: "999px",
            padding: "2px 10px",
            fontSize: "12px",
            fontWeight: 800,
          }}
        >
          {st.label}
        </span>
      </div>
      <div
        style={{
          fontFamily: "var(--font-fredoka), sans-serif",
          fontWeight: 700,
          fontSize: "24px",
          color: "#A03A69",
        }}
      >
        {soles(p.amountCents)}
      </div>
      <div style={{ fontSize: "14px" }}>
        Operación: <b data-testid="op">{p.operationCode}</b>
        {p.yapeName && <> · Yape a nombre de «{p.yapeName}»</>}
      </div>
      <div style={{ fontSize: "12px", color: "#7A5A55" }}>
        {p.coupleNames || "Pareja sin nombres"} · paga {p.payerName}
        {p.payerEmail ? ` (${p.payerEmail})` : ""} · {when(p.createdAt)}
      </div>
      {p.rejectReason && <div style={{ fontSize: "12px" }}>Motivo: {p.rejectReason}</div>}
      {p.status === "pending" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "6px" }}>
          <form action={approvePaymentAction}>
            <input type="hidden" name="id" value={p.id} />
            <button
              type="submit"
              style={{
                width: "100%",
                minHeight: "48px",
                borderRadius: "999px",
                border: "none",
                background: "#A03A69",
                color: "#FFFFFF",
                fontFamily: "inherit",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Ya lo vi en mi Yape · Aprobar
            </button>
          </form>
          <form
            action={rejectPaymentAction}
            style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}
          >
            <input type="hidden" name="id" value={p.id} />
            <select
              name="reason"
              aria-label="Motivo del rechazo"
              style={{
                flex: "1 1 100%",
                minHeight: "44px",
                minWidth: 0,
                borderRadius: "12px",
                border: "1px solid #E3D3CC",
                padding: "0 8px",
                fontFamily: "inherit",
              }}
            >
              {REJECT_REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
            <button
              type="submit"
              style={{
                flex: "1 1 100%",
                minHeight: "44px",
                borderRadius: "999px",
                border: "1px solid #E3D3CC",
                background: "#FFFFFF",
                color: "#A33A2E",
                fontFamily: "inherit",
                fontWeight: 800,
                padding: "0 14px",
                cursor: "pointer",
              }}
            >
              Rechazar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default async function Page() {
  // El layout y la página se renderizan en paralelo: esta comprobación NO se puede dejar solo
  // en el layout, o los datos llegarían a la respuesta aunque el layout diga 404.
  await requireAdmin();
  const rows = await listPaymentsForAdmin(await getDb(), { limit: 100 });
  const pending = rows.filter((r) => r.status === "pending");
  const done = rows.filter((r) => r.status !== "pending").slice(0, 30);
  return (
    <div
      style={{
        width: "100%",
        minHeight: "100dvh",
        boxSizing: "border-box",
        padding: "28px 20px 24px",
        background: "#F5EEEA",
        fontFamily: "var(--font-nunito), sans-serif",
        color: "#3B2220",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ margin: 0, fontFamily: "var(--font-fredoka), sans-serif", fontSize: "28px" }}>
          Pagos
        </h1>
        <a
          href="/admin/pagos/export"
          style={{ fontWeight: 800, fontSize: "14px", textDecoration: "none" }}
        >
          Descargar Excel ↓
        </a>
      </div>
      <p style={{ margin: 0, fontSize: "13px", color: "#7A5A55" }}>
        Aprueba solo si ves el mismo número de operación y el mismo monto en <b>tu</b> app de Yape.
      </p>

      <h2 style={{ margin: "6px 0 0", fontSize: "16px" }}>Por revisar ({pending.length})</h2>
      {pending.length === 0 && (
        <div style={{ fontSize: "14px", color: "#7A5A55" }}>No hay pagos pendientes.</div>
      )}
      {pending.map((p) => (
        <Card key={p.id} p={p} />
      ))}

      <h2 style={{ margin: "10px 0 0", fontSize: "16px" }}>Últimos revisados</h2>
      {done.map((p) => (
        <Card key={p.id} p={p} />
      ))}
    </div>
  );
}
