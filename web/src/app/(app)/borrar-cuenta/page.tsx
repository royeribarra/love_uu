import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Borrar mi cuenta · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.row{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45}
.dot{flex-shrink:0;width:8px;height:8px;border-radius:50%;background:#A33A2E;margin-top:7px}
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
          href="/ajustes"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          ‹ Ajustes
        </Link>
        <div>
          <h1
            style={{
              margin: "0",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "28px",
              lineHeight: "1.05",
            }}
          >
            Borrar mi cuenta
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", lineHeight: "1.45", color: "#7A5A55" }}>
            No se puede deshacer. Antes puedes descargar tus datos desde Ajustes.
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
              fontSize: "17px",
            }}
          >
            Qué se borra
          </div>
          <div className="row">
            <span className="dot"></span>Tu perfil, tu ánimo, tu diario y tus fechas de ciclo.
          </div>
          <div className="row">
            <span className="dot"></span>Todo lo que subiste a sus recuerdos.
          </div>
          <div className="row">
            <span className="dot"></span>El espacio con Ana se cierra y ella recibe el aviso
            cuidadoso.
          </div>
          <div className="row">
            <span className="dot"></span>Tus créditos sin usar. La membresía se cancela en la
            tienda.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="confirma" style={{ fontSize: "13px", fontWeight: "700" }}>
            Escribe BORRAR para confirmar
          </label>
          <input
            id="confirma"
            type="text"
            placeholder="BORRAR"
            style={{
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
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          <Link
            className="btn"
            href="/registro"
            style={{ background: "#A33A2E", color: "#FFFFFF" }}
          >
            Borrar mi cuenta para siempre
          </Link>
          <Link
            className="btn"
            href="/ajustes"
            style={{ background: "transparent", color: "#3B2220", border: "1px solid #E3D3CC" }}
          >
            Cancelar
          </Link>
        </div>
      </div>
    </>
  );
}
