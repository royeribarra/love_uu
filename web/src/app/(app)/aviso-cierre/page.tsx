import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Aviso de cierre · Love uu" };

const styles = `body{margin:0}
a{color:#24464F}a:hover{color:#4F8590}
.row{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45}
.dot{flex-shrink:0;width:8px;height:8px;border-radius:50%;background:#4F8590;margin-top:7px}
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
          background: "#EEF1F1",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#24464F",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <div style={{ fontSize: "12px", fontWeight: "800", color: "#5F6A6D" }}>Vista de Ana</div>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: "700",
            fontSize: "26px",
            letterSpacing: "-0.03em",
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
        </div>
        <div>
          <h1
            style={{
              margin: "0",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "28px",
              lineHeight: "1.1",
            }}
          >
            Luis cerró su espacio compartido
          </h1>
          <p style={{ margin: "8px 0 0", fontSize: "15px", lineHeight: "1.5" }}>
            Sabemos que esto puede doler. Tómate tu tiempo, no tienes que hacer nada ahora.
          </p>
        </div>
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "6px",
          }}
        >
          <div style={{ fontSize: "12px", fontWeight: "800", color: "#5F6A6D" }}>
            Luis dejó un mensaje
          </div>
          <div style={{ fontSize: "15px", lineHeight: "1.5" }}>
            {'"Gracias por todo lo que vivimos. Te deseo lo mejor."'}
          </div>
          <div style={{ fontSize: "12px", color: "#5F6A6D" }}>
            Puedes leerlo después. No se puede responder.
          </div>
        </div>
        <div
          style={{
            background: "#D9DEDF",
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
              fontSize: "17px",
            }}
          >
            Qué pasa ahora
          </div>
          <div className="row">
            <span className="dot"></span>Sus recuerdos quedan en una cápsula cerrada por 30 días.
          </div>
          <div className="row">
            <span className="dot"></span>Los zumbidos y el ánimo compartido ya están apagados.
          </div>
          <div className="row">
            <span className="dot"></span>Pasas a Modo yo, gratis, para acompañarte día a día.
          </div>
        </div>
        <div style={{ fontSize: "13px", lineHeight: "1.45" }}>
          Si sientes que no puedes con esto, habla con alguien. Línea 113, opción 5 (MINSA),
          gratuita.
        </div>
        <Link
          href="/modo-yo"
          style={{
            marginTop: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "52px",
            borderRadius: "999px",
            background: "#24464F",
            color: "#FFFFFF",
            fontWeight: "800",
            fontSize: "16px",
            textDecoration: "none",
          }}
        >
          Ir a Modo yo
        </Link>
      </div>
    </>
  );
}
