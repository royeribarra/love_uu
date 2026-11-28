import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Unirse por invitación · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:0% 0%}
.check{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4}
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
          gap: "14px",
        }}
      >
        <div style={{ fontSize: "12px", fontWeight: "800", color: "#7A5A55" }}>
          Vista de Ana · abrió loveuu.app/k7p2qx
        </div>
        <div
          style={{
            background: "#E6DAD3",
            borderRadius: "24px",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "10px",
            textAlign: "center",
          }}
        >
          <div
            className="pet"
            role="img"
            aria-label="Perrito saludando"
            style={{ width: "120px", height: "101px", borderRadius: "18px" }}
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
            Luis te invitó a Love uu
          </h1>
          <p style={{ margin: "0", fontSize: "14px", lineHeight: "1.45" }}>
            Un espacio privado solo para ustedes dos. Nadie más puede verlo.
          </p>
        </div>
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
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "18px",
            }}
          >
            Antes de entrar, las reglas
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
        <p style={{ margin: "0", fontSize: "12px", lineHeight: "1.45", color: "#7A5A55" }}>
          Primero verificamos tu número. Luis no verá tus datos hasta que aceptes.
        </p>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          <Link className="btn" href="/mascota" style={{ background: "#A03A69", color: "#FFFFFF" }}>
            Acepto y me uno
          </Link>
          <Link
            className="btn"
            href="/registro"
            style={{ background: "transparent", color: "#3B2220", border: "1px solid #E3D3CC" }}
          >
            No conozco a esta persona
          </Link>
        </div>
      </div>
    </>
  );
}
