import type { Metadata } from "next";
import { acceptRulesAction, goToInvite } from "@/app/actions";
import { formatCode } from "@/lib/couple";
import { requireStep } from "@/lib/session";
import { appUrl } from "@/lib/url";

export const metadata: Metadata = { title: "Vinculación · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF}
.p1{background-position:0% 0%}
.card{background:#FFFFFF;border-radius:20px;padding:16px}
.check{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4}
.btn{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:999px;font-weight:800;font-size:16px;text-decoration:none}
`;

export default async function Page({ searchParams }: PageProps<"/vinculacion">) {
  const state = await requireStep("/vinculacion");
  const sp = await searchParams;
  const code = state.couple!.inviteCode;
  const inviteUrl = `${await appUrl()}/unirse/${code}`;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(
    `Te invito a nuestro espacio en Love uu 💞 Entra aquí: ${inviteUrl}`,
  )}`;
  const partner = state.partner;

  return (
    <>
      <style>{styles}</style>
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
          gap: "14px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "26px",
              letterSpacing: "-0.03em",
              color: "#A03A69",
            }}
          >
            love u
            <svg
              width="9"
              height="8"
              viewBox="0 0 20 18"
              aria-hidden="true"
              style={{ margin: "0 2px" }}
            >
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              ></path>
            </svg>
            u
          </div>
          <div style={{ fontSize: "12px", fontWeight: "800", color: "#7A5A55" }}>Paso 5 de 7</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ flex: "1 1 0", minWidth: "0" }}>
            <h1
              style={{
                margin: "0",
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: "700",
                fontSize: "30px",
                lineHeight: "1.05",
              }}
            >
              Vincúlate con tu pareja
            </h1>
            <p
              style={{ margin: "6px 0 0", fontSize: "14px", lineHeight: "1.45", color: "#7A5A55" }}
            >
              Comparte tu código. Cuando los dos acepten, se abre su espacio.
            </p>
          </div>
          <div
            className="pet p1"
            role="img"
            aria-label="Perrito saludando"
            style={{ width: "96px", height: "81px", borderRadius: "18px", flexShrink: "0" }}
          ></div>
        </div>
        <div
          className="card"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "4px",
            background: "#E6DAD3",
          }}
        >
          <div
            style={{
              fontSize: "12px",
              fontWeight: "800",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#7A5A55",
            }}
          >
            Tu código
          </div>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "36px",
              letterSpacing: "0.12em",
              color: "#A03A69",
            }}
          >
            {formatCode(code)}
          </div>
        </div>
        <a
          className="btn"
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          style={{ background: "#A03A69", color: "#FFFFFF" }}
        >
          Enviar invitación por WhatsApp
        </a>
        <form action={goToInvite} style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="codigo" style={{ fontSize: "13px", fontWeight: "700" }}>
            ¿Tu pareja ya te mandó su código?
          </label>
          <input
            id="codigo"
            name="code"
            type="text"
            autoCapitalize="characters"
            autoComplete="off"
            required
            placeholder="Escribe su código"
            style={{
              height: "48px",
              borderRadius: "14px",
              border: "1px solid #E3D3CC",
              background: "#FFFFFF",
              padding: "0 14px",
              fontFamily: "var(--font-nunito), sans-serif",
              fontSize: "16px",
              color: "#3B2220",
              boxSizing: "border-box",
            }}
          />
          {sp.error === "codigo" && (
            <div role="alert" style={{ fontSize: "13px", fontWeight: 700, color: "#A03A69" }}>
              El código tiene 6 letras o números.
            </div>
          )}
          <button
            type="submit"
            className="btn"
            style={{
              background: "#FFFFFF",
              color: "#3B2220",
              border: "1px solid #E3D3CC",
              fontFamily: "inherit",
              cursor: "pointer",
            }}
          >
            Usar su código
          </button>
        </form>
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "18px",
            }}
          >
            Reglas de nuestro espacio
          </div>
          <div className="check">
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              aria-hidden="true"
              style={{ flexShrink: "0", marginTop: "1px" }}
            >
              <circle cx="9" cy="9" r="9" fill="#E8697D"></circle>
              <path
                d="M5 9.5 L8 12 L13 6.5"
                stroke="#FFFFFF"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
            </svg>
            Nada se comparte sin el sí de los dos
          </div>
          <div className="check">
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              aria-hidden="true"
              style={{ flexShrink: "0", marginTop: "1px" }}
            >
              <circle cx="9" cy="9" r="9" fill="#E8697D"></circle>
              <path
                d="M5 9.5 L8 12 L13 6.5"
                stroke="#FFFFFF"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
            </svg>
            Sin desnudos ni contenido sexual
          </div>
          <div className="check">
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              aria-hidden="true"
              style={{ flexShrink: "0", marginTop: "1px" }}
            >
              <circle cx="9" cy="9" r="9" fill="#E8697D"></circle>
              <path
                d="M5 9.5 L8 12 L13 6.5"
                stroke="#FFFFFF"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
            </svg>
            Cualquiera puede cerrar el espacio cuando quiera
          </div>
          <div className="check">
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              aria-hidden="true"
              style={{ flexShrink: "0", marginTop: "1px" }}
            >
              <circle cx="9" cy="9" r="9" fill="#E8697D"></circle>
              <path
                d="M5 9.5 L8 12 L13 6.5"
                stroke="#FFFFFF"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
            </svg>
            Los zumbidos son cariño, no control
          </div>
        </div>
        <form
          action={acceptRulesAction}
          style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "8px" }}
        >
          <div style={{ fontSize: "13px", textAlign: "center", color: "#7A5A55" }}>
            {partner
              ? `${partner.name.split(" ")[0]} aceptó · falta tu confirmación`
              : "Cuando tu pareja use el código, te avisamos."}
          </div>
          <button
            type="submit"
            className="btn"
            style={{
              background: "#3B2220",
              color: "#F5EEEA",
              border: "none",
              fontFamily: "inherit",
              cursor: "pointer",
            }}
          >
            Acepto las reglas
          </button>
        </form>
      </div>
    </>
  );
}
