import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Modo yo · Love uu" };

const styles = `body{margin:0}
a{color:#24464F}a:hover{color:#4F8590}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF}
.p6{background-position:100% 100%}
.card{background:#FFFFFF;border-radius:20px;padding:14px 16px}
.tiny{font-size:12px;color:#5F6A6D}
.mood{min-height:44px;border-radius:12px;border:2px solid #D9DEDF;background:#FFFFFF;font-family:var(--font-nunito),sans-serif;font-size:12px;font-weight:800;color:#24464F}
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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
          <div className="tiny" style={{ fontWeight: "800" }}>
            Día 6 de 30
          </div>
        </div>
        <div
          style={{
            background: "#24464F",
            color: "#FFFFFF",
            borderRadius: "24px",
            padding: "18px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div
            style={{
              fontSize: "12px",
              fontWeight: "800",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#B9CBCF",
            }}
          >
            Fase 1 de 4 · Protesta
          </div>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "22px",
              lineHeight: "1.2",
            }}
          >
            Extrañar y querer volver es normal
          </div>
          <div
            style={{
              height: "6px",
              borderRadius: "3px",
              background: "#2F5A64",
              overflow: "hidden",
            }}
          >
            <div style={{ width: "20%", height: "100%", background: "#E8697D" }}></div>
          </div>
          <div style={{ fontSize: "13px", color: "#D9DEDF" }}>
            Lectura de 3 min · ejercicio de respiración
          </div>
        </div>
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ fontWeight: "800" }}>¿Cómo te sientes hoy?</div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
              gap: "6px",
            }}
            role="group"
            aria-label="Check-in de hoy"
          >
            <button
              type="button"
              className="mood"
              data-toast="Check-in guardado. Un día a la vez"
              style={{ background: "#24464F", color: "#FFFFFF", borderColor: "#24464F" }}
              aria-pressed="true"
            >
              Mal
            </button>
            <button type="button" className="mood" data-toast="Check-in guardado. Un día a la vez">
              Bajón
            </button>
            <button type="button" className="mood" data-toast="Check-in guardado. Un día a la vez">
              Normal
            </button>
            <button type="button" className="mood" data-toast="Check-in guardado. Un día a la vez">
              Bien
            </button>
            <button type="button" className="mood" data-toast="Check-in guardado. Un día a la vez">
              Feliz
            </button>
          </div>
        </div>
        <div
          className="card"
          style={{ background: "#A9C3C8", display: "flex", flexDirection: "column", gap: "4px" }}
        >
          <div style={{ fontWeight: "800" }}>Llevas cinco días difíciles</div>
          <div style={{ fontSize: "13px", lineHeight: "1.45" }}>
            Hablar con un profesional ayuda. Línea 113, opción 5 (MINSA), gratuita.
          </div>
        </div>
        <Link
          href="/capsula"
          className="card"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            textDecoration: "none",
            color: "#24464F",
          }}
        >
          <div
            className="pet p6"
            role="img"
            aria-label="Pancho pensativo, te acompaña"
            style={{ width: "76px", height: "64px", borderRadius: "12px", flexShrink: "0" }}
          ></div>
          <div style={{ minWidth: "0" }}>
            <div style={{ fontWeight: "800" }}>Cápsula de recuerdos</div>
            <div className="tiny">24 días para decidir. Pancho se queda contigo.</div>
          </div>
        </Link>
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <div style={{ fontWeight: "800" }}>Tu coach</div>
          <div style={{ fontSize: "13px", lineHeight: "1.45" }}>
            Gratis: contenido guiado por fases y diario. Con membresía: coach con IA para conversar.
          </div>
        </div>
        <nav className="nav" style={{ marginTop: "auto" }} aria-label="Navegación de Modo yo">
          <Link className="on" href="/modo-yo" aria-current="page">
            Hoy
          </Link>
          <Link href="/fases">Fases</Link>
          <Link href="/coach">Coach</Link>
          <Link href="/diario">Diario</Link>
        </nav>
      </div>
    </>
  );
}
