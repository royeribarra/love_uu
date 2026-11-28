"use client";

import { useState } from "react";
import Link from "next/link";

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF}
.p5{background-position:50% 100%}
.p3{background-position:100% 0%}
.card{background:#FFFFFF;border-radius:20px;padding:14px 16px}
.tiny{font-size:12px;color:#7A5A55}
.chip{background:#F7D5DC;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700}
.nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid #E3D3CC;padding-top:8px}
.nav a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;font-size:11px;font-weight:700;color:#7A5A55;text-decoration:none}
.nav svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.nav .on{color:#A03A69;font-weight:800}
`;

type State = { shown?: boolean };

function useVals() {
  const [state, setRaw] = useState<State>({});
  const self = { state, setState: (s: State) => setRaw((p) => ({ ...p, ...s })) };

  const shown = !!(self.state && self.state.shown);
  return { shown: shown, hidden: !shown, reveal: () => self.setState({ shown: true }) };
}

export default function Page() {
  const v = useVals();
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "22px",
            }}
          >
            Pregunta del día
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontWeight: "800",
              fontSize: "13px",
            }}
          >
            <svg width="14" height="13" viewBox="0 0 20 18" aria-hidden="true">
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              ></path>
            </svg>
            12 días
          </div>
        </div>
        <div
          style={{
            background: "#E6DAD3",
            borderRadius: "24px",
            padding: "20px 18px",
            display: "flex",
            flexDirection: "column",
            gap: "6px",
          }}
        >
          <div
            className="tiny"
            style={{ fontWeight: "800", letterSpacing: "0.1em", textTransform: "uppercase" }}
          >
            Jueves 27 de noviembre
          </div>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "28px",
              lineHeight: "1.1",
              color: "#A03A69",
            }}
          >
            ¿Qué canción te recuerda a mí?
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="resp" style={{ fontSize: "13px", fontWeight: "700" }}>
            Tu respuesta
          </label>
          <textarea
            id="resp"
            rows={3}
            placeholder="Escribe aquí…"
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
            defaultValue="Contigo, de Kevin Kaarl"
          />
        </div>
        {v.hidden && (
          <>
            <div className="card" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                className="pet p5"
                role="img"
                aria-label="Pancho esperando, jugando con un ovillo"
                style={{ width: "76px", height: "64px", borderRadius: "12px", flexShrink: "0" }}
              ></div>
              <div style={{ minWidth: "0" }}>
                <div style={{ fontWeight: "800", fontSize: "15px" }}>Ana ya respondió</div>
                <div className="tiny">Su respuesta se revela cuando respondas tú.</div>
              </div>
            </div>
            <button
              type="button"
              onClick={v.reveal}
              style={{
                minHeight: "52px",
                borderRadius: "999px",
                border: "none",
                background: "#A03A69",
                color: "#FFFFFF",
                fontFamily: "var(--font-nunito), sans-serif",
                fontWeight: "800",
                fontSize: "16px",
                cursor: "pointer",
              }}
            >
              Responder y revelar
            </button>
          </>
        )}
        {v.shown && (
          <>
            <div
              className="card"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                border: "2px solid #E8697D",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  className="pet p3"
                  role="img"
                  aria-label="Pancho feliz"
                  style={{ width: "56px", height: "47px", borderRadius: "10px", flexShrink: "0" }}
                ></div>
                <div style={{ fontWeight: "800", fontSize: "15px" }}>Ana respondió</div>
              </div>
              <div style={{ fontSize: "15px", lineHeight: "1.45" }}>
                {'"La que sonaba en el micro cuando nos conocimos en Barranco."'}
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  style={{
                    minHeight: "44px",
                    flex: "1 1 0",
                    borderRadius: "999px",
                    border: "1px solid #E3D3CC",
                    background: "#FFFFFF",
                    fontFamily: "var(--font-nunito), sans-serif",
                    fontWeight: "700",
                    color: "#3B2220",
                  }}
                  data-toast="Le mandaste un corazón a su respuesta"
                >
                  Reaccionar
                </button>
                <button
                  type="button"
                  style={{
                    minHeight: "44px",
                    flex: "1 1 0",
                    borderRadius: "999px",
                    border: "1px solid #E3D3CC",
                    background: "#FFFFFF",
                    fontFamily: "var(--font-nunito), sans-serif",
                    fontWeight: "700",
                    color: "#3B2220",
                  }}
                  data-toast="Los comentarios llegan en la siguiente versión"
                >
                  Comentar
                </button>
              </div>
            </div>
            <div style={{ textAlign: "center", fontWeight: "800", color: "#A03A69" }}>
              Racha de 13 días · Pancho creció
            </div>
          </>
        )}
        <Link
          href="/coincidencias"
          className="card"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            textDecoration: "none",
            color: "#3B2220",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: "600",
                fontSize: "17px",
              }}
            >
              Coincidencias de la semana
            </span>
            <span style={{ fontSize: "13px", fontWeight: "800", color: "#A03A69" }}>
              Responder ›
            </span>
          </div>
          <div className="tiny">Solo aparecen los planes en los que los dos dijeron sí.</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            <span className="chip">Cocinar juntos</span>
            <span className="chip">Ir a la playa</span>
            <span className="chip">Maratón de pelis</span>
          </div>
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
          <Link className="on" aria-current="page" href="/pregunta">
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
