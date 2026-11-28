import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Registro · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.dog{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:0% 0%}
.cat{background-image:url(/mascota-gato.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:0% 0%}
.btn{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;border-radius:999px;font-weight:800;font-size:16px;text-decoration:none}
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
          padding: "40px 20px 24px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <div style={{ fontSize: "12px", fontWeight: "800", color: "#7A5A55", textAlign: "right" }}>
          Paso 1 de 7
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "10px",
            marginTop: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "64px",
              letterSpacing: "-0.03em",
              lineHeight: "1",
              color: "#A03A69",
            }}
          >
            love u
            <svg
              width="20"
              height="18"
              viewBox="0 0 20 18"
              aria-hidden="true"
              style={{ margin: "0 4px" }}
            >
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              ></path>
            </svg>
            u
          </div>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "20px",
              textAlign: "center",
            }}
          >
            Un espacio privado para dos
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: "12px" }}>
          <div
            className="dog"
            role="img"
            aria-label="Perrito saludando"
            style={{ width: "140px", height: "118px", borderRadius: "20px" }}
          ></div>
          <div
            className="cat"
            role="img"
            aria-label="Gatito saludando"
            style={{ width: "140px", height: "118px", borderRadius: "20px" }}
          ></div>
        </div>
        <p
          style={{
            margin: "0",
            textAlign: "center",
            fontSize: "15px",
            lineHeight: "1.5",
            color: "#7A5A55",
          }}
        >
          Una pregunta al día, zumbidos que se sienten y sus recuerdos, solo para ustedes.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "auto" }}>
          <label htmlFor="cel" style={{ fontSize: "13px", fontWeight: "700" }}>
            Tu número de celular
          </label>
          <div style={{ display: "flex", gap: "8px" }}>
            <div
              style={{
                height: "52px",
                display: "flex",
                alignItems: "center",
                padding: "0 14px",
                borderRadius: "14px",
                border: "1px solid #E3D3CC",
                background: "#FFFFFF",
                fontWeight: "800",
              }}
            >
              +51
            </div>
            <input
              id="cel"
              type="tel"
              placeholder="987 654 321"
              style={{
                flex: "1 1 0",
                minWidth: "0",
                height: "52px",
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
          </div>
        </div>
        <Link className="btn" href="/perfil" style={{ background: "#A03A69", color: "#FFFFFF" }}>
          Recibir código por SMS
        </Link>
        <Link
          className="btn"
          href="/perfil"
          style={{ background: "#FFFFFF", color: "#3B2220", border: "1px solid #E3D3CC" }}
        >
          Continuar con Google
        </Link>
        <p
          style={{
            margin: "0",
            textAlign: "center",
            fontSize: "12px",
            lineHeight: "1.45",
            color: "#7A5A55",
          }}
        >
          {"Al continuar aceptas los "}
          <a href="#" data-toast="Los términos están por redactar">
            Términos
          </a>
          {" y la "}
          <a href="#" data-toast="La política de privacidad está por redactar">
            Política de privacidad
          </a>
          .
        </p>
      </div>
    </>
  );
}
