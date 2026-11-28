import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Consentimiento del registro de ciclo · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pt{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45}
.pt b{display:block}
.ok{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4}
.ok input{width:22px;height:22px;accent-color:#A03A69;flex-shrink:0;margin:0}
.btn{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:999px;font-weight:800;font-size:16px;text-decoration:none;border:none;font-family:var(--font-nunito),sans-serif;cursor:pointer}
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
              fontSize: "28px",
              lineHeight: "1.05",
            }}
          >
            Registro de ciclo
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", lineHeight: "1.45", color: "#7A5A55" }}>
            Es opcional. Léelo con calma antes de activarlo.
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
          <div className="pt">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              aria-hidden="true"
              fill="none"
              stroke="#A03A69"
              strokeWidth="1.8"
              strokeLinecap="round"
              style={{ flexShrink: "0" }}
            >
              <rect x="4" y="9" width="12" height="8" rx="2"></rect>
              <path d="M7 9 V6.5 a3 3 0 0 1 6 0 V9"></path>
            </svg>
            <div>
              <b>Es un dato de salud</b>Lo guardamos cifrado y solo tú puedes verlo.
            </div>
          </div>
          <div className="pt">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              aria-hidden="true"
              fill="none"
              stroke="#A03A69"
              strokeWidth="1.8"
              strokeLinecap="round"
              style={{ flexShrink: "0" }}
            >
              <circle cx="10" cy="10" r="7.5"></circle>
              <path d="M5 15 L15 5"></path>
            </svg>
            <div>
              <b>Ana nunca ve tus fechas</b>
              {'Solo ve "necesito cuidados" si tú decides activarlo.'}
            </div>
          </div>
          <div className="pt">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              aria-hidden="true"
              fill="none"
              stroke="#A03A69"
              strokeWidth="1.8"
              strokeLinecap="round"
              style={{ flexShrink: "0" }}
            >
              <path d="M4 6 H16 M8 6 V4 H12 V6 M6 6 L7 17 H13 L14 6"></path>
            </svg>
            <div>
              <b>Lo borras cuando quieras</b>Al desactivarlo, se eliminan todas tus fechas.
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div className="ok">
            <input id="ok1" type="checkbox" />
            <label htmlFor="ok1">
              {"Acepto que Love uu guarde mis fechas de ciclo para darme recordatorios. "}
              <b>Obligatorio para activar.</b>
            </label>
          </div>
          <div className="ok">
            <input id="ok2" type="checkbox" />
            <label htmlFor="ok2">
              {
                'Quiero que la app me sugiera activar "necesito cuidados" en ciertos días. Opcional.'
              }
            </label>
          </div>
        </div>
        <a
          href="#"
          data-toast="La política de privacidad está por redactar"
          style={{ fontSize: "13px", fontWeight: "700" }}
        >
          Cómo cuidamos tus datos
        </a>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          <Link className="btn" href="/animo" style={{ background: "#A03A69", color: "#FFFFFF" }}>
            Activar registro
          </Link>
          <Link
            className="btn"
            href="/animo"
            style={{ background: "transparent", color: "#3B2220", border: "1px solid #E3D3CC" }}
          >
            Ahora no
          </Link>
        </div>
      </div>
    </>
  );
}
