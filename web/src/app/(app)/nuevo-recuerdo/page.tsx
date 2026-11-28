import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nuevo recuerdo · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.ph{position:relative;aspect-ratio:1;border-radius:12px;background:#E6DAD3;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#7A5A55}
.sel{outline:3px solid #A03A69;outline-offset:-3px}
.badge{position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:50%;background:#A03A69;color:#FFFFFF;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center}
.f{display:flex;flex-direction:column;gap:6px}
.f label{font-size:13px;font-weight:700}
.f input,.f textarea{border-radius:14px;border:1px solid #E3D3CC;background:#FFFFFF;padding:12px 14px;font-family:var(--font-nunito),sans-serif;font-size:15px;color:#3B2220;box-sizing:border-box;resize:none}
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link
            href="/recuerdos"
            style={{
              minHeight: "44px",
              display: "flex",
              alignItems: "center",
              fontWeight: "800",
              textDecoration: "none",
            }}
          >
            ‹ Recuerdos
          </Link>
          <div style={{ fontSize: "12px", fontWeight: "800", color: "#7A5A55" }}>2 de 10 fotos</div>
        </div>
        <h1
          style={{
            margin: "0",
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: "700",
            fontSize: "28px",
            lineHeight: "1.05",
          }}
        >
          Nuevo recuerdo
        </h1>
        <div
          style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "6px" }}
          role="group"
          aria-label="Fotos de tu galería"
        >
          <div className="ph sel">
            Foto<span className="badge">1</span>
          </div>
          <div className="ph sel">
            Foto<span className="badge">2</span>
          </div>
          <div className="ph">Foto</div>
          <div className="ph">Foto</div>
          <div className="ph">Foto</div>
          <div className="ph">Foto</div>
        </div>
        <div className="f">
          <label htmlFor="titulo">Título</label>
          <input id="titulo" type="text" defaultValue="Ceviche en Chorrillos" />
        </div>
        <div className="f">
          <label htmlFor="fecha">Fecha</label>
          <input id="fecha" type="text" defaultValue="27 de noviembre de 2026" />
        </div>
        <div className="f">
          <label htmlFor="nota-rec">Nota (opcional)</label>
          <textarea
            id="nota-rec"
            rows={2}
            defaultValue="El mejor ceviche y la peor foto de los dos"
          />
        </div>
        <div
          style={{
            background: "#E6DAD3",
            borderRadius: "16px",
            padding: "10px 14px",
            fontSize: "13px",
            lineHeight: "1.45",
          }}
        >
          {"Las fotos se comprimen y pasan una revisión automática antes de guardarse. "}
          <Link href="/foto-rechazada" style={{ fontWeight: "800" }}>
            Qué pasa si una no se puede subir
          </Link>
        </div>
        <Link
          href="/recuerdos"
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
          Guardar recuerdo
        </Link>
      </div>
    </>
  );
}
