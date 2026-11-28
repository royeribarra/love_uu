import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Coach · Love uu" };

const styles = `body{margin:0}
a{color:#24464F}a:hover{color:#4F8590}
.ex{background:#FFFFFF;border-radius:18px;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;text-decoration:none;color:#24464F;min-height:44px}
.ex b{font-size:15px}
.ex span{font-size:12px;color:#5F6A6D}
.nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid #D9DEDF;padding-top:8px}
.nav a{display:flex;align-items:center;justify-content:center;min-height:48px;font-size:13px;font-weight:700;color:#5F6A6D;text-decoration:none}
.nav .on{color:#24464F;font-weight:800}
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
          padding: "28px 20px 12px",
          background: "#EEF1F1",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#24464F",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <h1
          style={{
            margin: "0",
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: "700",
            fontSize: "28px",
            lineHeight: "1.05",
          }}
        >
          Tu coach
        </h1>
        <div
          style={{
            fontSize: "12px",
            fontWeight: "800",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "#5F6A6D",
          }}
        >
          Gratis · ejercicios guiados
        </div>
        <a className="ex" href="#" data-toast="Ejercicio de 3 minutos (contenido por escribir)">
          <div>
            <b>Respira 4 · 7 · 8</b>
            <br />
            <span>3 min · para la ansiedad de la noche</span>
          </div>
          <span>›</span>
        </a>
        <a className="ex" href="#" data-toast="Ejercicio de escritura (contenido por escribir)">
          <div>
            <b>Una carta que no vas a enviar</b>
            <br />
            <span>10 min · para soltar lo que no dijiste</span>
          </div>
          <span>›</span>
        </a>
        <a className="ex" href="#" data-toast="Lista de planes propios (contenido por escribir)">
          <div>
            <b>Tres planes solo para ti</b>
            <br />
            <span>5 min · para la fase 3</span>
          </div>
          <span>›</span>
        </a>
        <div
          style={{
            fontSize: "12px",
            fontWeight: "800",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "#5F6A6D",
            marginTop: "4px",
          }}
        >
          Con Love uu Plus · coach con IA
        </div>
        <div
          style={{
            background: "#24464F",
            color: "#FFFFFF",
            borderRadius: "22px",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div
            style={{
              alignSelf: "flex-end",
              maxWidth: "80%",
              background: "#2F5A64",
              borderRadius: "16px 16px 4px 16px",
              padding: "10px 12px",
              fontSize: "14px",
            }}
          >
            No dejo de revisar si se conectó
          </div>
          <div
            style={{
              alignSelf: "flex-start",
              maxWidth: "85%",
              background: "#FFFFFF",
              color: "#24464F",
              borderRadius: "16px 16px 16px 4px",
              padding: "10px 12px",
              fontSize: "14px",
              lineHeight: "1.4",
            }}
          >
            Es muy común en la primera semana. ¿Probamos algo pequeño para hoy?
          </div>
          <div style={{ fontSize: "12px", color: "#D9DEDF" }}>
            No es terapia. Si hay riesgo, te mostramos la Línea 113, opción 5.
          </div>
        </div>
        <Link
          href="/tienda"
          style={{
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
          Conocer Love uu Plus
        </Link>
        <nav className="nav" style={{ marginTop: "auto" }} aria-label="Navegación de Modo yo">
          <Link href="/modo-yo">Hoy</Link>
          <Link href="/fases">Fases</Link>
          <Link className="on" href="/coach" aria-current="page">
            Coach
          </Link>
          <Link href="/diario">Diario</Link>
        </nav>
      </div>
    </>
  );
}
