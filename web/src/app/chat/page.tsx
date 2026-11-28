import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Chat · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.her{align-self:flex-start;max-width:76%;background:#FFFFFF;border-radius:18px 18px 18px 6px;padding:10px 14px;font-size:15px;line-height:1.4}
.me{align-self:flex-end;max-width:76%;background:#A03A69;color:#FFFFFF;border-radius:18px 18px 6px 18px;padding:10px 14px;font-size:15px;line-height:1.4}
.time{font-size:11px;color:#7A5A55;align-self:center}
.nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid #E3D3CC;padding-top:8px}
.nav a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;font-size:11px;font-weight:700;color:#7A5A55;text-decoration:none}
.nav svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.nav .on{color:#A03A69;font-weight:800}
.ib{width:44px;height:44px;border-radius:50%;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0}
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
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            paddingBottom: "10px",
            borderBottom: "1px solid #E3D3CC",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              background: "#F4C1CB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "18px",
              color: "#A03A69",
            }}
          >
            A
          </div>
          <div style={{ flex: "1 1 0", minWidth: "0" }}>
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: "600",
                fontSize: "20px",
              }}
            >
              Ana
            </div>
            <div style={{ fontSize: "12px", color: "#7A5A55" }}>Necesita cuidados hoy</div>
          </div>
          <div
            style={{ fontSize: "11px", fontWeight: "800", color: "#7A5A55", textAlign: "right" }}
          >
            Solo ustedes
            <br />
            dos
          </div>
        </div>
        <div
          style={{
            flexGrow: "1",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            overflow: "hidden",
          }}
        >
          <div className="time">Hoy</div>
          <div className="her">¿Ya viste la pregunta de hoy? 👀 te toca</div>
          <div className="me">Ya voy, déjame pensar bien la canción jaja</div>
          <div
            style={{
              alignSelf: "center",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "#E6DAD3",
              borderRadius: "999px",
              padding: "8px 14px",
              fontSize: "13px",
              fontWeight: "800",
            }}
          >
            <span style={{ display: "flex", gap: "3px" }} aria-hidden="true">
              <i
                style={{
                  display: "block",
                  width: "12px",
                  height: "7px",
                  borderRadius: "4px",
                  background: "#A03A69",
                }}
              ></i>
              <i
                style={{
                  display: "block",
                  width: "12px",
                  height: "7px",
                  borderRadius: "4px",
                  background: "#A03A69",
                }}
              ></i>
              <i style={{ display: "block", width: "6px" }}></i>
              <i
                style={{
                  display: "block",
                  width: "12px",
                  height: "7px",
                  borderRadius: "4px",
                  background: "#A03A69",
                }}
              ></i>
              <i
                style={{
                  display: "block",
                  width: "12px",
                  height: "7px",
                  borderRadius: "4px",
                  background: "#A03A69",
                }}
              ></i>
            </span>
            Ana te mandó un doble toque · 9:14
          </div>
          <div className="her" style={{ padding: "6px" }}>
            <div
              style={{
                height: "130px",
                borderRadius: "14px",
                background: "#E6DAD3",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "12px",
                fontWeight: "700",
                color: "#7A5A55",
              }}
            >
              Foto
            </div>
            <div style={{ padding: "6px 8px 2px" }}>El ceviche de hoy 🥹</div>
          </div>
          <div className="me">Guárdala en recuerdos 💛</div>
          <div className="time">Las fotos pasan una revisión automática antes de enviarse.</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            type="button"
            className="ib"
            aria-label="Enviar foto"
            data-toast="Aquí se abre tu galería de fotos"
            style={{ background: "#FFFFFF", border: "1px solid #E3D3CC" }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              aria-hidden="true"
              fill="none"
              stroke="#3B2220"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2.5" y="4" width="15" height="12" rx="2.5"></rect>
              <circle cx="7.5" cy="8.5" r="1.5"></circle>
              <path d="M17.5 13 L13 9 L5 16"></path>
            </svg>
          </button>
          <label htmlFor="mensaje" style={{ position: "absolute", left: "-9999px" }}>
            Mensaje
          </label>
          <input
            id="mensaje"
            type="text"
            placeholder="Escribe un mensaje…"
            style={{
              flex: "1 1 0",
              minWidth: "0",
              height: "44px",
              borderRadius: "999px",
              border: "1px solid #E3D3CC",
              background: "#FFFFFF",
              padding: "0 16px",
              fontFamily: "var(--font-nunito), sans-serif",
              fontSize: "15px",
              color: "#3B2220",
              boxSizing: "border-box",
            }}
          />
          <Link
            href="/zumbido"
            className="ib"
            aria-label="Enviar zumbido"
            style={{ background: "#A03A69", textDecoration: "none" }}
          >
            <span style={{ display: "flex", gap: "3px" }} aria-hidden="true">
              <i
                style={{
                  display: "block",
                  width: "9px",
                  height: "7px",
                  borderRadius: "4px",
                  background: "#FFFFFF",
                }}
              ></i>
              <i
                style={{
                  display: "block",
                  width: "9px",
                  height: "7px",
                  borderRadius: "4px",
                  background: "#FFFFFF",
                }}
              ></i>
            </span>
          </Link>
        </div>
        <nav className="nav" aria-label="Navegación principal">
          <Link href="/inicio">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 9.5 L10 3.5 L17 9.5 V17 H12.5 V12 H7.5 V17 H3 Z"></path>
            </svg>
            Inicio
          </Link>
          <Link className="on" aria-current="page" href="/chat">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4.5 H16 A1.5 1.5 0 0 1 17.5 6 V12.5 A1.5 1.5 0 0 1 16 14 H9 L5.5 17 V14 H4 A1.5 1.5 0 0 1 2.5 12.5 V6 A1.5 1.5 0 0 1 4 4.5 Z"></path>
            </svg>
            Chat
          </Link>
          <Link href="/pregunta">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5"></circle>
              <path d="M7.8 8 A2.3 2.3 0 1 1 10.8 10.2 C10.2 10.5 10 11 10 11.8"></path>
              <path d="M10 14.3 L10 14.4"></path>
            </svg>
            Pregunta
          </Link>
          <Link href="/recuerdos">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <rect x="2.5" y="4" width="15" height="12" rx="2.5"></rect>
              <circle cx="7.5" cy="8.5" r="1.5"></circle>
              <path d="M17.5 13 L13 9 L5 16"></path>
            </svg>
            Recuerdos
          </Link>
          <Link href="/animo">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="7" r="3.5"></circle>
              <path d="M3.5 17.5 C4.5 13.5 7 12 10 12 C13 12 15.5 13.5 16.5 17.5"></path>
            </svg>
            Yo
          </Link>
        </nav>
      </div>
    </>
  );
}
