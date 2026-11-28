import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cerrar espacio · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.row{display:flex;gap:12px;align-items:flex-start;font-size:15px;line-height:1.45}
.dot{flex-shrink:0;width:10px;height:10px;border-radius:50%;background:#7A5A55;margin-top:7px}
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
          href="/animo"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          ‹ Yo
        </Link>
        <div>
          <h1
            style={{
              margin: "0",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "30px",
              lineHeight: "1.05",
            }}
          >
            ¿Quieres cerrar este espacio?
          </h1>
          <p style={{ margin: "8px 0 0", fontSize: "14px", color: "#7A5A55" }}>
            No necesitas el permiso de nadie para hacerlo.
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
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "18px",
            }}
          >
            Esto pasará al cerrar
          </div>
          <div className="row">
            <span className="dot"></span>Se apagan al instante los zumbidos, el ánimo y el modo
            cuidados.
          </div>
          <div className="row">
            <span className="dot"></span>Tus widgets dejan de mostrar fotos de la pareja.
          </div>
          <div className="row">
            <span className="dot"></span>Los recuerdos quedan en una cápsula cerrada por 30 días. Si
            los dos quieren volver, se reabre todo.
          </div>
          <div className="row">
            <span className="dot"></span>Al día 30 se archivan por 2 años. Solo recuperas lo que
            subiste tú, con una solicitud formal.
          </div>
          <div className="row">
            <span className="dot"></span>Ana recibirá un aviso cuidadoso.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="despedida" style={{ fontSize: "13px", fontWeight: "700" }}>
            Mensaje de despedida (opcional)
          </label>
          <textarea
            id="despedida"
            rows={3}
            placeholder="Si quieres, deja unas palabras…"
            style={{
              borderRadius: "16px",
              border: "1px solid #E3D3CC",
              background: "#FFFFFF",
              padding: "12px 14px",
              fontFamily: "var(--font-nunito), sans-serif",
              fontSize: "15px",
              color: "#3B2220",
              resize: "none",
              boxSizing: "border-box",
            }}
          />
        </div>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          <Link className="btn" href="/modo-yo" style={{ background: "#3B2220", color: "#F5EEEA" }}>
            Cerrar espacio
          </Link>
          <Link
            className="btn"
            href="/animo"
            style={{ background: "transparent", color: "#3B2220", border: "1px solid #E3D3CC" }}
          >
            Volver
          </Link>
        </div>
      </div>
    </>
  );
}
