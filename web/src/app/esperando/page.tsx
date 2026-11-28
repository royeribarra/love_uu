import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Esperando a tu pareja · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:50% 100%}
.step{display:flex;gap:12px;align-items:center;font-size:15px}
.dot{width:26px;height:26px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800}
.btn{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:999px;font-weight:800;font-size:16px;text-decoration:none}
`;

export default function Page() {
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
          gap: "16px",
        }}
      >
        <Link
          href="/vinculacion"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          ‹ Vinculación
        </Link>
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
            className="pet"
            role="img"
            aria-label="Pancho jugando mientras espera"
            style={{ width: "160px", height: "134px", borderRadius: "22px" }}
          ></div>
          <h1
            style={{
              margin: "0",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "28px",
              lineHeight: "1.1",
            }}
          >
            Esperando a Ana
          </h1>
          <p style={{ margin: "0", fontSize: "14px", lineHeight: "1.45", color: "#7A5A55" }}>
            Te avisamos con un zumbido cuando acepte.
          </p>
        </div>
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div className="step">
            <span
              className="dot"
              style={{ background: "#A03A69", color: "#FFFFFF" }}
              aria-hidden="true"
            >
              ✓
            </span>
            Enviaste la invitación
          </div>
          <div className="step">
            <span
              className="dot"
              style={{ background: "#A03A69", color: "#FFFFFF" }}
              aria-hidden="true"
            >
              ✓
            </span>
            Ana abrió el enlace
          </div>
          <div className="step">
            <span
              className="dot"
              style={{ background: "#F7D5DC", color: "#3B2220" }}
              aria-hidden="true"
            >
              3
            </span>
            <b>Ana acepta las reglas</b>
          </div>
        </div>
        <div
          style={{
            background: "#E6DAD3",
            borderRadius: "18px",
            padding: "12px 14px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: "12px", color: "#7A5A55" }}>Tu código</div>
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: "700",
                fontSize: "22px",
                letterSpacing: "0.1em",
                color: "#A03A69",
              }}
            >
              K7P·2QX
            </div>
          </div>
          <div style={{ fontSize: "12px", color: "#3B2220", textAlign: "right" }}>
            Vence en
            <br />
            <b>23 horas</b>
          </div>
        </div>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          <a
            className="btn"
            href="#"
            style={{ background: "#FFFFFF", color: "#3B2220", border: "1px solid #E3D3CC" }}
            data-toast="Invitación reenviada a Ana"
          >
            Reenviar invitación
          </a>
          <Link className="btn" href="/mascota" style={{ background: "#A03A69", color: "#FFFFFF" }}>
            Ana aceptó · continuar
          </Link>
        </div>
      </div>
    </>
  );
}
