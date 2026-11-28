"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { css } from "@/lib/css";

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF}
.p4{background-position:0% 100%}
.card{background:#FFFFFF;border-radius:20px;padding:14px 16px}
.tiny{font-size:12px;color:#7A5A55}
.mood{min-height:48px;border-radius:14px;font-family:var(--font-nunito),sans-serif;font-size:13px;font-weight:800;cursor:pointer}
.nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid #E3D3CC;padding-top:8px}
.nav a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;font-size:11px;font-weight:700;color:#7A5A55;text-decoration:none}
.nav svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.nav .on{color:#A03A69;font-weight:800}
`;

type State = { mood?: string; care?: boolean };

function useVals() {
  const [state, setRaw] = useState<State>({});
  const self = { state, setState: (s: State) => setRaw((p) => ({ ...p, ...s })) };

  const st = self.state || {};
  const picked = st.mood || "Bajón";
  const care = st.care === undefined ? true : st.care;
  const moods = ["Mal", "Bajón", "Normal", "Bien", "Feliz"].map((n) => {
    const on = n === picked;
    return {
      name: n,
      on: on,
      style: on
        ? "background: #A03A69; color: #FFFFFF; border: 2px solid #A03A69"
        : "background: #FFFFFF; color: #3B2220; border: 2px solid #E3D3CC",
      pick: () => self.setState({ mood: n }),
    };
  });
  return { moods: moods, care: care, toggle: () => self.setState({ care: !care }) };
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
            ¿Cómo estás hoy?
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#7A5A55" }}>
            Solo tú decides qué ve Ana.
          </p>
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "6px" }}
          role="group"
          aria-label="Ánimo de hoy"
        >
          {v.moods.map((m, i0) => (
            <Fragment key={i0}>
              <button
                type="button"
                className="mood"
                onClick={m.pick}
                style={css(m.style)}
                aria-pressed={m.on}
              >
                {m.name}
              </button>
            </Fragment>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="nota" style={{ fontSize: "13px", fontWeight: "700" }}>
            Nota para mí (privada)
          </label>
          <input
            id="nota"
            type="text"
            placeholder="Hoy me siento…"
            style={{
              height: "48px",
              borderRadius: "14px",
              border: "1px solid #E3D3CC",
              background: "#FFFFFF",
              padding: "0 14px",
              fontFamily: "var(--font-nunito), sans-serif",
              fontSize: "15px",
              color: "#3B2220",
              boxSizing: "border-box",
            }}
          />
        </div>
        <div
          className="card"
          style={{ background: "#F7D5DC", display: "flex", flexDirection: "column", gap: "10px" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              className="pet p4"
              role="img"
              aria-label="Pancho panza arriba pidiendo mimos"
              style={{ width: "76px", height: "64px", borderRadius: "12px", flexShrink: "0" }}
            ></div>
            <div style={{ flex: "1 1 0", minWidth: "0" }}>
              <label
                htmlFor="cuidados"
                style={{
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: "600",
                  fontSize: "19px",
                  display: "block",
                }}
              >
                Necesito cuidados
              </label>
              <div style={{ fontSize: "13px" }}>Hoy quiero mimos y paciencia.</div>
            </div>
            <input
              id="cuidados"
              type="checkbox"
              checked={v.care}
              onChange={v.toggle}
              style={{ width: "28px", height: "28px", accentColor: "#A03A69", flexShrink: "0" }}
            />
          </div>
          {v.care && (
            <>
              <div style={{ background: "#FFFFFF", borderRadius: "14px", padding: "10px 12px" }}>
                <div className="tiny">Ana solo verá</div>
                <div style={{ fontWeight: "800" }}>{'"Luis necesita cuidados hoy"'}</div>
                <div className="tiny">Y una idea: mandarle algo rico o un zumbido.</div>
              </div>
            </>
          )}
        </div>
        <Link
          href="/ciclo"
          className="card"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            textDecoration: "none",
            color: "#3B2220",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "800" }}>
            <span>Registro de ciclo · desactivado</span>
            <span style={{ color: "#A03A69" }}>Activar ›</span>
          </div>
          <div className="tiny">
            Opcional. Requiere tu consentimiento. Nunca se comparte el detalle, solo el modo
            cuidados si tú lo activas.
          </div>
        </Link>
        <Link
          href="/ajustes"
          style={{
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: "800",
            fontSize: "14px",
            color: "#7A5A55",
          }}
        >
          Ajustes y privacidad ›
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
          <Link href="/recuerdos">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <rect x="2.5" y="4" width="15" height="12" rx="2.5"></rect>
              <circle cx="7.5" cy="8.5" r="1.5"></circle>
              <path d="M17.5 13 L13 9 L5 16"></path>
            </svg>
            Recuerdos
          </Link>
          <Link className="on" aria-current="page" href="/animo">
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
