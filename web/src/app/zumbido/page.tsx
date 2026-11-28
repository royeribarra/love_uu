"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { css } from "@/lib/css";

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF}
.p2{background-position:50% 0%}
.tiny{font-size:12px;color:#7A5A55}
.pat{display:flex;flex-direction:column;align-items:flex-start;gap:8px;min-height:72px;border-radius:16px;padding:12px 14px;font-family:var(--font-nunito),sans-serif;font-size:15px;font-weight:800;color:#3B2220;cursor:pointer;text-align:left;box-sizing:border-box}
.pulses{display:flex;align-items:center;gap:4px;height:10px}
.pulses i{display:block;height:10px;border-radius:5px;background:#A03A69}
`;

type State = { picked?: string; sent?: number };

function useVals() {
  const [state, setRaw] = useState<State>({});
  const self = { state, setState: (s: State) => setRaw((p) => ({ ...p, ...s })) };

  const st = self.state || {};
  const picked = st.picked || "toque";
  const sent = st.sent || 0;
  const defs = [
    { id: "toque", name: "Toque", bars: [18, 18] },
    { id: "doble", name: "Doble toque", bars: [14, 14, 0, 14, 14] },
    { id: "extrano", name: "Te extraño", bars: [14, 14, 60] },
    { id: "llamame", name: "Llámame", bars: [10, 10, 10, 10, 10] },
  ];
  const patterns = defs.map((d) => {
    const on = d.id === picked;
    return {
      name: d.name,
      on: on,
      style: on
        ? "background: #FFFFFF; border: 2px solid #A03A69"
        : "background: #FFFFFF; border: 2px solid #E3D3CC",
      bars: d.bars.map((w: number) => ({
        style: w === 0 ? "width: 10px; background: transparent" : "width: " + w + "px",
      })),
      pick: () => self.setState({ picked: d.id }),
    };
  });
  return {
    patterns: patterns,
    sent: sent > 0,
    left: Math.max(0, 5 - sent),
    send: () => self.setState({ sent: Math.min(5, sent + 1) }),
  };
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
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        <Link
          href="/inicio"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          ‹ Inicio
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
            Zumbido para Ana
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#7A5A55" }}>
            Elige cómo quieres que vibre su celular.
          </p>
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}
        >
          {v.patterns.map((p, i0) => (
            <Fragment key={i0}>
              <button
                type="button"
                className="pat"
                onClick={p.pick}
                style={css(p.style)}
                aria-pressed={p.on}
              >
                <span>{p.name}</span>
                <span className="pulses" aria-hidden="true">
                  {p.bars.map((b, i1) => (
                    <Fragment key={i1}>
                      <i style={css(b.style)}></i>
                    </Fragment>
                  ))}
                </span>
              </button>
            </Fragment>
          ))}
        </div>
        <div
          style={{
            flexGrow: "1",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "14px",
          }}
        >
          <button
            type="button"
            onClick={v.send}
            style={{
              width: "172px",
              height: "172px",
              borderRadius: "50%",
              border: "none",
              background: "#A03A69",
              color: "#FFFFFF",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "20px",
              lineHeight: "1.2",
              cursor: "pointer",
              boxShadow: "0 0 0 14px #F7D5DC, 0 0 0 28px #EFE6E1",
            }}
          >
            Toca
            <br />
            para zumbar
          </button>
          {v.sent && (
            <>
              <div style={{ fontWeight: "800", color: "#A03A69", marginTop: "18px" }}>
                Zumbido enviado · bzz bzz
              </div>
            </>
          )}
        </div>
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            padding: "12px 14px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            className="pet p2"
            role="img"
            aria-label="Pancho sorprendido"
            style={{ width: "70px", height: "59px", borderRadius: "12px", flexShrink: "0" }}
          ></div>
          <div style={{ minWidth: "0" }}>
            <div style={{ fontWeight: "800", fontSize: "14px" }}>
              Ana te respondió con un doble toque · 9:14
            </div>
            <div className="tiny">
              {"Puedes enviar "}
              {v.left}
              {" más seguidos. Ana no recibe zumbidos de 11 p. m. a 7 a. m."}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
