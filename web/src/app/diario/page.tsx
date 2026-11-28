import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Diario · Love uu" };

const styles = `body{margin:0}
a{color:#24464F}a:hover{color:#4F8590}
.en{background:#FFFFFF;border-radius:18px;padding:12px 14px;display:flex;flex-direction:column;gap:4px}
.en .d{font-size:12px;font-weight:800;color:#5F6A6D}
.en .t{font-size:14px;line-height:1.45}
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
          Mi diario
        </h1>
        <p style={{ margin: "0", fontSize: "14px", color: "#5F6A6D" }}>
          Solo tú lo lees. Nunca se comparte.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="hoy" style={{ fontSize: "13px", fontWeight: "700" }}>
            Hoy, día 6
          </label>
          <textarea
            id="hoy"
            rows={4}
            placeholder="¿Qué te pasó hoy por la cabeza?"
            style={{
              borderRadius: "16px",
              border: "1px solid #D9DEDF",
              background: "#FFFFFF",
              padding: "12px 14px",
              fontFamily: "var(--font-nunito), sans-serif",
              fontSize: "15px",
              color: "#24464F",
              resize: "none",
              boxSizing: "border-box",
            }}
          />
          <button
            type="button"
            data-toast="Guardado en tu diario"
            style={{
              minHeight: "48px",
              borderRadius: "999px",
              border: "none",
              background: "#24464F",
              color: "#FFFFFF",
              fontFamily: "var(--font-nunito), sans-serif",
              fontWeight: "800",
              fontSize: "15px",
              cursor: "pointer",
            }}
          >
            Guardar
          </button>
        </div>
        <div className="en">
          <div className="d">Día 5 · Bajón</div>
          <div className="t">Volví a escuchar nuestra canción. Esta vez la pude terminar.</div>
        </div>
        <div className="en">
          <div className="d">Día 3 · Mal</div>
          <div className="t">Revisé su perfil tres veces. Mañana lo intento menos.</div>
        </div>
        <div className="en">
          <div className="d">Día 1 · Mal</div>
          <div className="t">No sé qué escribir, pero quería escribir algo.</div>
        </div>
        <nav className="nav" style={{ marginTop: "auto" }} aria-label="Navegación de Modo yo">
          <Link href="/modo-yo">Hoy</Link>
          <Link href="/fases">Fases</Link>
          <Link href="/coach">Coach</Link>
          <Link className="on" href="/diario" aria-current="page">
            Diario
          </Link>
        </nav>
      </div>
    </>
  );
}
