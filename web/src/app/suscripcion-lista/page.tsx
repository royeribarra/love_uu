import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Suscripción lista · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:100% 0%}
.row{display:flex;gap:10px;align-items:center;font-size:15px}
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
          padding: "48px 20px 24px",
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
            className="pet"
            role="img"
            aria-label="Pancho feliz"
            style={{ width: "170px", height: "143px", borderRadius: "24px" }}
          ></div>
          <h1
            style={{
              margin: "0",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "30px",
              lineHeight: "1.1",
            }}
          >
            ¡Ya son Love uu Plus!
          </h1>
          <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.5", color: "#7A5A55" }}>
            Ana también tiene todo desbloqueado. Le avisamos con un zumbido.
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
          <div className="row">
            <svg width="18" height="16" viewBox="0 0 20 18" aria-hidden="true">
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              ></path>
            </svg>
            50 GB para sus recuerdos
          </div>
          <div className="row">
            <svg width="18" height="16" viewBox="0 0 20 18" aria-hidden="true">
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              ></path>
            </svg>
            50 créditos de regalo ya en su cuenta
          </div>
          <div className="row">
            <svg width="18" height="16" viewBox="0 0 20 18" aria-hidden="true">
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              ></path>
            </svg>
            Preguntas temáticas desbloqueadas
          </div>
        </div>
        <div
          style={{
            background: "#E6DAD3",
            borderRadius: "16px",
            padding: "12px 14px",
            fontSize: "13px",
            lineHeight: "1.45",
          }}
        >
          Próximo cobro: S/ 11.90 el 28 de diciembre. Cancela cuando quieras desde Ajustes. Compra
          simulada en este prototipo.
        </div>
        <Link
          href="/inicio"
          style={{
            marginTop: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "52px",
            borderRadius: "999px",
            background: "#A03A69",
            color: "#FFFFFF",
            fontWeight: "800",
            fontSize: "16px",
            textDecoration: "none",
          }}
        >
          Volver al inicio
        </Link>
      </div>
    </>
  );
}
