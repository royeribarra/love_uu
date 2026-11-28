import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/db";
import { fullDateEs } from "@/lib/dates";
import { getPlus, latestPayments } from "@/lib/payments";
import { requireReady } from "@/lib/session";
import { MONTHLY_GIFT_CREDITS, PRODUCTS, soles } from "@/lib/shop";
import { PET_CSS, firstName, petClass } from "@/lib/ui";

export const metadata: Metadata = { title: "Tu pago · Love uu" };

const styles = `${PET_CSS}
.row{display:flex;gap:10px;align-items:center;font-size:15px}
`;

const Heart = () => (
  <svg width="18" height="16" viewBox="0 0 20 18" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path
      d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
      fill="#E8697D"
    />
  </svg>
);

export default async function Page() {
  const state = await requireReady();
  const db = await getDb();
  const coupleId = state.couple!.id;
  const [recent, plus] = await Promise.all([
    latestPayments(db, coupleId, 1),
    getPlus(db, coupleId),
  ]);
  const last = recent[0];
  const partner = firstName(state.partner?.name);
  const species = state.pet?.species ?? "dog";

  let pose: 1 | 2 | 3 | 4 | 5 | 6 = 5;
  let title = "Todavía no hay pagos";
  let text = "Cuando avises un pago con Yape, aquí verás cómo va.";
  if (last?.status === "pending") {
    title = "Estamos verificando tu pago";
    text = `Recibimos tu aviso de ${soles(last.amountCents)}. Lo revisamos a mano, normalmente el mismo día, y te avisamos.`;
  } else if (last?.status === "rejected") {
    pose = 6;
    title = "No pudimos verificar tu pago";
    const reason = (last.rejectReason ?? "No coincide con ningún pago").replace(/[.\s]+$/, "");
    text = `${reason}. Revisa el número de operación y vuelve a intentarlo.`;
  } else if (last?.status === "approved") {
    pose = 3;
    const item = PRODUCTS[last.product];
    title = item.kind === "plus" ? "¡Ya son Love uu Plus!" : `¡Sumaron ${item.credits} créditos!`;
    text =
      item.kind === "plus"
        ? `${partner} también tiene todo desbloqueado.`
        : "Ya están en su cuenta.";
  }

  return (
    <>
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "40px 20px 24px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "18px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
            textAlign: "center",
          }}
        >
          <div
            className={petClass(species, pose)}
            role="img"
            aria-label="Tu mascota"
            style={{ width: "170px", height: "143px", borderRadius: "24px" }}
          />
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "28px",
              lineHeight: 1.1,
            }}
          >
            {title}
          </h1>
          <p
            role="status"
            style={{ margin: 0, fontSize: "15px", lineHeight: 1.5, color: "#7A5A55" }}
          >
            {text}
          </p>
        </div>

        {plus.active && last?.status === "approved" && PRODUCTS[last.product].kind === "plus" && (
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: "20px",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div className="row">
              <Heart />
              50 GB para sus recuerdos
            </div>
            <div className="row">
              <Heart />
              {MONTHLY_GIFT_CREDITS} créditos de regalo cada mes
            </div>
            <div style={{ fontSize: "13px", color: "#7A5A55" }}>
              Plus activo hasta el {fullDateEs(plus.until!.toISOString().slice(0, 10))}. No hay
              cobros automáticos: pueden extenderlo cuando quieran.
            </div>
          </div>
        )}

        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          {last?.status === "rejected" && (
            <Link
              href={`/tienda/pagar?producto=${last.product}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "52px",
                borderRadius: "999px",
                background: "#FFFFFF",
                border: "2px solid #A03A69",
                color: "#A03A69",
                fontWeight: 800,
                textDecoration: "none",
              }}
            >
              Volver a intentarlo
            </Link>
          )}
          <Link
            href="/inicio"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "52px",
              borderRadius: "999px",
              background: "#A03A69",
              color: "#FFFFFF",
              fontWeight: 800,
              fontSize: "16px",
              textDecoration: "none",
            }}
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </>
  );
}
