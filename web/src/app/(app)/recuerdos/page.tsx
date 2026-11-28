import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Recuerdos · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.tiny{font-size:12px;color:#7A5A55}
.item{position:relative;background:#FFFFFF;border-radius:18px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.item::before{content:"";position:absolute;left:-21px;top:16px;width:10px;height:10px;border-radius:50%;background:#A03A69}
.ph{border-radius:12px;background:#E6DAD3;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#7A5A55}
.nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid #E3D3CC;padding-top:8px}
.nav a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;font-size:11px;font-weight:700;color:#7A5A55;text-decoration:none}
.nav svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.nav .on{color:#A03A69;font-weight:800}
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
          position: "relative",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <h1
            style={{
              margin: "0",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "30px",
              lineHeight: "1.05",
            }}
          >
            Recuerdos
          </h1>
          <div className="tiny" style={{ fontWeight: "800" }}>
            Espacio 82 % usado
          </div>
        </div>
        <div
          style={{ height: "8px", borderRadius: "4px", background: "#E3D3CC", overflow: "hidden" }}
        >
          <div style={{ width: "82%", height: "100%", background: "#A03A69" }}></div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            borderLeft: "2px solid #E3D3CC",
            marginLeft: "6px",
            paddingLeft: "16px",
          }}
        >
          <div className="item">
            <div className="tiny">Hoy</div>
            <div style={{ fontWeight: "800" }}>Ceviche en Chorrillos</div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: "6px",
              }}
            >
              <div className="ph" style={{ height: "96px" }}>
                Foto
              </div>
              <div className="ph" style={{ height: "96px" }}>
                Foto
              </div>
            </div>
          </div>
          <div className="item" style={{ background: "#F7D5DC" }}>
            <div className="tiny" style={{ color: "#3B2220" }}>
              15 oct · hito automático
            </div>
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: "600",
                fontSize: "18px",
                color: "#A03A69",
              }}
            >
              Cumplieron 8 meses
            </div>
          </div>
          <div className="item">
            <div className="tiny">2 oct</div>
            <div style={{ fontWeight: "800" }}>Primera racha de 7 días</div>
            <div className="tiny">Pancho subió al nivel 2</div>
          </div>
          <div className="item">
            <div className="tiny">20 sep</div>
            <div style={{ fontWeight: "800" }}>Cine y canchita</div>
            <div className="ph" style={{ height: "72px" }}>
              Foto
            </div>
          </div>
        </div>
        <div
          style={{
            background: "#E6DAD3",
            borderRadius: "18px",
            padding: "12px 14px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <div style={{ flex: "1 1 0", minWidth: "0" }}>
            <div style={{ fontWeight: "800", fontSize: "14px" }}>Su espacio está casi lleno</div>
            <div className="tiny" style={{ color: "#3B2220" }}>
              Consigan más con la membresía de pareja.
            </div>
          </div>
          <Link
            href="/tienda"
            style={{
              minHeight: "44px",
              display: "flex",
              alignItems: "center",
              padding: "0 14px",
              borderRadius: "999px",
              background: "#3B2220",
              color: "#F5EEEA",
              fontWeight: "800",
              fontSize: "13px",
              textDecoration: "none",
              flexShrink: "0",
            }}
          >
            Ver planes
          </Link>
        </div>
        <Link
          href="/nuevo-recuerdo"
          aria-label="Agregar recuerdo"
          style={{
            position: "absolute",
            right: "20px",
            bottom: "100px",
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            background: "#A03A69",
            color: "#FFFFFF",
            fontSize: "30px",
            lineHeight: "1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textDecoration: "none",
            boxShadow: "0 8px 20px -8px #A03A69",
          }}
        >
          +
        </Link>
        <nav className="nav" style={{ marginTop: "auto" }} aria-label="Navegación principal">
          <Link href="/inicio">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 9.5 L10 3.5 L17 9.5 V17 H12.5 V12 H7.5 V17 H3 Z"></path>
            </svg>
            Inicio
          </Link>
          <Link href="/chat">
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
          <Link className="on" aria-current="page" href="/recuerdos">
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
