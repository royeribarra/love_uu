import type { Metadata } from "next";
import { notifyFeatureAction } from "@/app/admin/acciones";
import { getDb } from "@/db";
import { featureRequestCounts } from "@/lib/proximamente";
import { requireAdmin } from "@/lib/session";
import { plural } from "@/lib/ui";

export const metadata: Metadata = { title: "Pedidos · Administración", robots: { index: false } };

export default async function Page({ searchParams }: PageProps<"/admin/pedidos">) {
  // El layout y la página se renderizan en paralelo: esta comprobación NO se puede dejar solo
  // en el layout, o los datos llegarían a la respuesta aunque el layout diga 404.
  await requireAdmin();
  const sp = await searchParams;
  const sent = typeof sp.avisados === "string" ? Number(sp.avisados) : null;
  const rows = await featureRequestCounts(await getDb());
  return (
    <div
      style={{
        width: "100%",
        minHeight: "100dvh",
        boxSizing: "border-box",
        padding: "0 20px 24px",
        background: "#F5EEEA",
        fontFamily: "var(--font-nunito), sans-serif",
        color: "#3B2220",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <h1 style={{ margin: 0, fontFamily: "var(--font-fredoka), sans-serif", fontSize: "28px" }}>
        Pedidos «Avísame»
      </h1>
      <p style={{ margin: 0, fontSize: "13px", color: "#7A5A55" }}>
        Cuántas personas pidieron que les avisemos de cada función «Muy pronto». Cuando una salga,
        pulsa «Avisar que salió»: les llega un aviso al celular a quienes la pidieron, una sola vez.
      </p>
      {sent !== null && Number.isFinite(sent) && (
        <div
          role="status"
          style={{ background: "#FFFFFF", borderRadius: "12px", padding: "10px 12px" }}
        >
          Avisamos a {plural(sent, "persona", "personas")}.
        </div>
      )}
      {rows.map((r) => (
        <div
          key={r.id}
          style={{
            background: "#FFFFFF",
            borderRadius: "18px",
            padding: "14px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
            <b>{r.name}</b>
            <span style={{ fontWeight: 800, color: "#A03A69" }}>{r.total}</span>
          </div>
          <div style={{ fontSize: "13px", color: "#7A5A55" }}>
            {r.total === 0
              ? "Nadie la pidió todavía."
              : r.pending === 0
                ? "Ya les avisamos a todos."
                : `${plural(r.pending, "persona espera", "personas esperan")} el aviso.`}
          </div>
          {r.pending > 0 && (
            <form
              action={notifyFeatureAction}
              style={{ display: "flex", gap: "8px", alignItems: "center" }}
            >
              <input type="hidden" name="id" value={r.id} />
              <label
                style={{
                  display: "flex",
                  gap: "6px",
                  alignItems: "center",
                  fontSize: "13px",
                  flex: 1,
                }}
              >
                <input type="checkbox" name="confirm" value="1" required />
                Ya está disponible en la app
              </label>
              <button
                type="submit"
                style={{
                  minHeight: "40px",
                  borderRadius: "10px",
                  border: "none",
                  background: "#A03A69",
                  color: "#FFFFFF",
                  fontWeight: 800,
                  padding: "0 12px",
                  font: "inherit",
                  cursor: "pointer",
                }}
              >
                Avisar que salió
              </button>
            </form>
          )}
        </div>
      ))}
    </div>
  );
}
