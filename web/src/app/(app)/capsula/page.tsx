"use client";

import { useState } from "react";
import Link from "next/link";

const styles = `body{margin:0}
a{color:#24464F}a:hover{color:#4F8590}
.opt{background:#FFFFFF;border-radius:18px;padding:14px 16px;display:flex;flex-direction:column;gap:4px;text-align:left;font-family:var(--font-nunito),sans-serif;color:#24464F;cursor:pointer}
.opt b{font-size:15px}
.opt span{font-size:13px;line-height:1.45;color:#5F6A6D}
`;

type State = { asked?: boolean };

function useVals() {
  const [state, setRaw] = useState<State>({});
  const self = { state, setState: (s: State) => setRaw((p) => ({ ...p, ...s })) };

  const asked = !!(self.state && self.state.asked);
  return { asked: asked, notAsked: !asked, ask: () => self.setState({ asked: true }) };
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
          padding: "28px 20px 24px",
          background: "#EEF1F1",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#24464F",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        <Link
          href="/modo-yo"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          ‹ Modo yo
        </Link>
        <div
          style={{
            background: "#24464F",
            color: "#FFFFFF",
            borderRadius: "24px",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
            textAlign: "center",
          }}
        >
          <svg
            width="44"
            height="44"
            viewBox="0 0 20 20"
            aria-hidden="true"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <rect x="4" y="9" width="12" height="8" rx="2"></rect>
            <path d="M7 9 V6.5 a3 3 0 0 1 6 0 V9"></path>
          </svg>
          <h1
            style={{
              margin: "0",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "26px",
              lineHeight: "1.1",
            }}
          >
            Cápsula de recuerdos
          </h1>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "40px",
              lineHeight: "1",
              color: "#F7D5DC",
            }}
          >
            24 días
          </div>
          <div style={{ fontSize: "13px", color: "#D9DEDF" }}>
            para decidir · 312 fotos y 87 respuestas guardadas
          </div>
        </div>
        <p style={{ margin: "0", fontSize: "14px", lineHeight: "1.5" }}>
          Nadie puede ver los recuerdos mientras la cápsula está cerrada, ni tú ni Luis.
        </p>
        {v.notAsked && (
          <>
            <button
              type="button"
              className="opt"
              onClick={v.ask}
              style={{ border: "2px solid #4F8590" }}
            >
              <b>Proponer volver</b>
              <span>Si Luis también dice que sí, se reabre todo tal como estaba.</span>
            </button>
          </>
        )}
        {v.asked && (
          <>
            <div className="opt" style={{ background: "#A9C3C8" }}>
              <b>Propuesta enviada</b>
              <span style={{ color: "#24464F" }}>
                Luis no sabrá que la enviaste a menos que él también proponga volver.
              </span>
            </div>
          </>
        )}
        <div className="opt">
          <b>Dejar que se archive</b>
          <span>
            Al día 30 se archiva por 2 años. Solo recuperas lo que subiste tú, con una solicitud
            formal.
          </span>
        </div>
        <a
          href="#"
          className="opt"
          data-toast="Antes de borrar te pediremos confirmarlo"
          style={{ textDecoration: "none" }}
        >
          <b style={{ color: "#A33A2E" }}>Borrar ahora lo que subí</b>
          <span>Se elimina para siempre. Te pediremos confirmarlo.</span>
        </a>
      </div>
    </>
  );
}
