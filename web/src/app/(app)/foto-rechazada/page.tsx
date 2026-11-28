import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Foto no permitida · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:100% 100%}
.row{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45}
.dot{flex-shrink:0;width:8px;height:8px;border-radius:50%;background:#A03A69;margin-top:7px}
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
          href="/nuevo-recuerdo"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          ‹ Nuevo recuerdo
        </Link>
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
            aria-label="Pancho pensativo"
            style={{ width: "150px", height: "126px", borderRadius: "22px" }}
          ></div>
          <h1
            style={{
              margin: "0",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "26px",
              lineHeight: "1.1",
            }}
          >
            Una foto no se pudo subir
          </h1>
          <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.5" }}>
            La revisión automática detectó desnudez o contenido sexual, que no está permitido en
            Love uu.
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
          <div className="row">
            <span className="dot"></span>La foto no se guardó y nadie la vio, ni siquiera Ana.
          </div>
          <div className="row">
            <span className="dot"></span>La otra foto de este recuerdo sí se subió.
          </div>
          <div className="row">
            <span className="dot"></span>Esta regla existe para protegerlos a los dos.
          </div>
        </div>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          <Link
            className="btn"
            href="/nuevo-recuerdo"
            style={{ background: "#A03A69", color: "#FFFFFF" }}
          >
            Elegir otra foto
          </Link>
          <a
            className="btn"
            href="#"
            style={{ background: "transparent", color: "#3B2220", border: "1px solid #E3D3CC" }}
            data-toast="Pedido de revisión enviado. Te avisamos en 24 horas"
          >
            Creo que es un error
          </a>
          <div style={{ fontSize: "12px", textAlign: "center", color: "#7A5A55" }}>
            Si pides revisión, una persona del equipo verá solo esa foto.
          </div>
        </div>
      </div>
    </>
  );
}
