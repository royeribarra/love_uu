import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Widgets · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF}
.p6{background-position:100% 100%}
.w{border-radius:24px;padding:14px;display:flex;flex-direction:column;gap:4px;box-sizing:border-box}
.cap{font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#7A5A55}
.app{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;font-weight:700}
.ico{width:58px;height:58px;border-radius:15px;background:#FFFFFF}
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
          background: "#E6DAD3",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        <div className="cap">Pantalla de inicio del celular · en pareja</div>
        <div
          style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "14px" }}
        >
          <Link
            href="/zumbido"
            className="w"
            style={{
              background: "#F5EEEA",
              aspectRatio: "1",
              textDecoration: "none",
              color: "#3B2220",
            }}
          >
            <div className="cap">Ana y Luis</div>
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: "700",
                fontSize: "38px",
                lineHeight: "1",
                color: "#A03A69",
              }}
            >
              247
              <br />
              días
            </div>
            <div style={{ marginTop: "auto", fontSize: "12px", fontWeight: "700" }}>
              Toca para un zumbido
            </div>
          </Link>
          <Link
            href="/pregunta"
            className="w"
            style={{
              background: "#FFFFFF",
              aspectRatio: "1",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              textDecoration: "none",
              color: "#3B2220",
            }}
          >
            <div
              className="pet p6"
              role="img"
              aria-label="Pancho pensativo"
              style={{ width: "100px", height: "84px", borderRadius: "12px" }}
            ></div>
            <div style={{ fontWeight: "800", fontSize: "13px" }}>Pancho los extraña</div>
            <div style={{ fontSize: "11px", color: "#7A5A55" }}>Falta la pregunta de hoy</div>
          </Link>
        </div>
        <div
          className="w"
          style={{ background: "#F7D5DC", flexDirection: "row", alignItems: "center", gap: "12px" }}
        >
          <svg
            width="28"
            height="25"
            viewBox="0 0 20 18"
            aria-hidden="true"
            style={{ flexShrink: "0" }}
          >
            <path
              d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
              fill="#E8697D"
            ></path>
          </svg>
          <div>
            <div className="cap" style={{ color: "#3B2220" }}>
              Ana
            </div>
            <div style={{ fontWeight: "800" }}>Necesita cuidados hoy</div>
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: "14px",
            justifyItems: "center",
            marginTop: "6px",
          }}
        >
          <Link href="/inicio" className="app" style={{ textDecoration: "none", color: "#3B2220" }}>
            <div
              className="ico"
              style={{
                background: "#A03A69",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: "700",
                  fontSize: "24px",
                  color: "#FFFFFF",
                }}
              >
                u
                <svg
                  width="7"
                  height="6"
                  viewBox="0 0 20 18"
                  aria-hidden="true"
                  style={{ margin: "0 1px" }}
                >
                  <path
                    d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                    fill="#E8697D"
                  ></path>
                </svg>
                u
              </div>
            </div>
            Love uu
          </Link>
          <div className="app">
            <div className="ico"></div>Fotos
          </div>
          <div className="app">
            <div className="ico"></div>Música
          </div>
          <div className="app">
            <div className="ico"></div>Mapas
          </div>
        </div>
        <div className="cap" style={{ marginTop: "10px" }}>
          Después de cerrar el espacio · Modo yo
        </div>
        <Link
          href="/modo-yo"
          className="w"
          style={{ background: "#D9DEDF", color: "#24464F", textDecoration: "none" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "20px",
            }}
          >
            love u
            <svg
              width="7"
              height="6"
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
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "22px",
            }}
          >
            Hoy es un día a la vez
          </div>
          <div style={{ fontSize: "13px" }}>Toca para tu check-in de hoy</div>
        </Link>
        <div style={{ fontSize: "12px", lineHeight: "1.45", color: "#3B2220" }}>
          Al cerrar el espacio, ningún widget vuelve a mostrar fotos ni datos de la expareja.
        </div>
      </div>
    </>
  );
}
