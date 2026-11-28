import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Fases de la ruptura · Love uu" };

const styles = `body{margin:0}
a{color:#24464F}a:hover{color:#4F8590}
.ph{background:#FFFFFF;border-radius:18px;padding:14px 16px;display:flex;gap:12px;align-items:flex-start}
.n{flex-shrink:0;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px}
.t{font-family:var(--font-fredoka),sans-serif;font-weight:600;font-size:18px}
.x{font-size:13px;line-height:1.45;color:#5F6A6D}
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
          Tus 30 días
        </h1>
        <p style={{ margin: "0", fontSize: "14px", lineHeight: "1.45", color: "#5F6A6D" }}>
          Cuatro fases basadas en estudios sobre rupturas. Cada persona avanza a su ritmo y puede
          volver atrás.
        </p>
        <div className="ph" style={{ border: "2px solid #24464F" }}>
          <span className="n" style={{ background: "#24464F", color: "#FFFFFF" }}>
            1
          </span>
          <div>
            <div className="t">Protesta · días 1 a 7</div>
            <div className="x">
              Extrañar y querer volver es normal. El cerebro lo vive como una abstinencia.
            </div>
            <div
              style={{
                marginTop: "8px",
                height: "6px",
                borderRadius: "3px",
                background: "#D9DEDF",
                overflow: "hidden",
              }}
            >
              <div style={{ width: "85%", height: "100%", background: "#E8697D" }}></div>
            </div>
            <div className="x" style={{ marginTop: "4px", fontWeight: "800", color: "#24464F" }}>
              Estás aquí · día 6
            </div>
          </div>
        </div>
        <div className="ph">
          <span className="n" style={{ background: "#D9DEDF", color: "#24464F" }}>
            2
          </span>
          <div>
            <div className="t">Tristeza · días 8 a 14</div>
            <div className="x">
              Bajón y cansancio. Mejora poco a poco, aunque no en línea recta.
            </div>
          </div>
        </div>
        <div className="ph">
          <span className="n" style={{ background: "#D9DEDF", color: "#24464F" }}>
            3
          </span>
          <div>
            <div className="t">¿Quién soy sin ti? · días 15 a 22</div>
            <div className="x">Reconstruir tus gustos, amigos y planes propios.</div>
          </div>
        </div>
        <div className="ph">
          <span className="n" style={{ background: "#D9DEDF", color: "#24464F" }}>
            4
          </span>
          <div>
            <div className="t">Crecimiento · días 23 a 30</div>
            <div className="x">Lo que aprendiste y qué quieres para lo que viene.</div>
          </div>
        </div>
        <div className="x">Textos revisados por un psicólogo antes del lanzamiento.</div>
        <nav className="nav" style={{ marginTop: "auto" }} aria-label="Navegación de Modo yo">
          <Link href="/modo-yo">Hoy</Link>
          <Link className="on" href="/fases" aria-current="page">
            Fases
          </Link>
          <Link href="/coach">Coach</Link>
          <Link href="/diario">Diario</Link>
        </nav>
      </div>
    </>
  );
}
