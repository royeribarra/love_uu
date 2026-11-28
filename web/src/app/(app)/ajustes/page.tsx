import Link from "next/link";
import type { Metadata } from "next";
import { signOutAction } from "@/app/actions";
import { requireReady } from "@/lib/session";

export const metadata: Metadata = { title: "Ajustes y privacidad · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.sec{font-size:12px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#7A5A55;margin-top:4px}
.box{background:#FFFFFF;border-radius:18px;display:flex;flex-direction:column}
.it{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:50px;padding:0 14px;border-bottom:1px solid #F0E6E1;font-size:15px;text-decoration:none;color:#3B2220}
.it:last-child{border-bottom:none}
.it span.v{font-size:13px;color:#7A5A55;font-weight:700}
.it input{width:22px;height:22px;accent-color:#A03A69;flex-shrink:0}
`;

export default async function Page() {
  const state = await requireReady();
  const partner = state.partner?.name.split(" ")[0] ?? "tu pareja";

  return (
    <>
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "28px 20px 20px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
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
        <h1
          style={{
            margin: "0 0 4px",
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: "700",
            fontSize: "28px",
            lineHeight: "1.05",
          }}
        >
          Ajustes y privacidad
        </h1>
        <div className="sec">Avisos</div>
        <div className="box">
          <div className="it">
            <span>Pregunta del día</span>
            <span className="v">8:00 p. m.</span>
          </div>
          <div className="it">
            <label htmlFor="zb">Recibir zumbidos</label>
            <input id="zb" type="checkbox" defaultChecked />
          </div>
          <div className="it">
            <span>No molestar</span>
            <span className="v">11 p. m. a 7 a. m.</span>
          </div>
        </div>
        <div className="sec">Qué ve {partner}</div>
        <div className="box">
          <div className="it">
            <label htmlFor="sh-animo">Mi ánimo del día</label>
            <input id="sh-animo" type="checkbox" defaultChecked />
          </div>
          <div className="it">
            <label htmlFor="sh-cuid">Modo cuidados</label>
            <input id="sh-cuid" type="checkbox" defaultChecked />
          </div>
          <Link className="it" href="/ciclo">
            <span>Registro de ciclo</span>
            <span className="v">Desactivado ›</span>
          </Link>
        </div>
        <div className="sec">Cuenta</div>
        <div className="box">
          <Link className="it" href="/tienda">
            <span>Membresía de pareja</span>
            <span className="v">Gratis ›</span>
          </Link>
          <a className="it" href="#" data-toast="Te enviaremos tus datos por correo en 48 horas">
            <span>Descargar mis datos</span>
            <span className="v">›</span>
          </a>
          <Link className="it" href="/cerrar">
            <span>Cerrar el espacio con {partner}</span>
            <span className="v">›</span>
          </Link>
          <form action={signOutAction} style={{ display: "contents" }}>
            <button
              type="submit"
              className="it"
              style={{
                background: "none",
                border: "none",
                width: "100%",
                font: "inherit",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span>Cerrar sesión</span>
              <span className="v">›</span>
            </button>
          </form>
          <Link className="it" href="/borrar-cuenta">
            <span style={{ color: "#A33A2E", fontWeight: "800" }}>Borrar mi cuenta</span>
            <span className="v">›</span>
          </Link>
        </div>
        <p style={{ margin: "4px 0 0", fontSize: "12px", lineHeight: "1.45", color: "#7A5A55" }}>
          Nunca compartimos tu ubicación. {partner} no puede ver qué cambias aquí, solo el
          resultado.
        </p>
      </div>
    </>
  );
}
