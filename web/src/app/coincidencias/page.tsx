"use client";

import { Fragment, useState } from "react";
import Link from "next/link";

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:100% 0%}
.ans{flex:1 1 0;min-height:56px;border-radius:999px;font-family:var(--font-nunito),sans-serif;font-weight:800;font-size:17px;cursor:pointer}
.chip{background:#F7D5DC;border-radius:999px;padding:8px 14px;font-size:14px;font-weight:700}
`;

type State = { i?: number; mine?: string[] };

function useVals() {
  const [state, setRaw] = useState<State>({});
  const self = { state, setState: (s: State) => setRaw((p) => ({ ...p, ...s })) };

  const cards = [
    "Cocinar juntos",
    "Ir a la playa",
    "Maratón de pelis",
    "Clase de salsa",
    "Viaje a Cusco",
  ];
  const anaYes = ["Cocinar juntos", "Ir a la playa", "Maratón de pelis", "Viaje a Cusco"];
  const st = self.state || {};
  const i = st.i || 0;
  const mine = st.mine || [];
  const answer = (yes: boolean) =>
    self.setState({ i: i + 1, mine: yes ? mine.concat([cards[i]]) : mine });
  const matches = mine.filter((c: string) => anaYes.indexOf(c) !== -1);
  return {
    playing: i < cards.length,
    done: i >= cards.length,
    card: cards[Math.min(i, cards.length - 1)],
    progress: "Plan " + (Math.min(i, cards.length - 1) + 1) + " de " + cards.length,
    yes: () => answer(true),
    no: () => answer(false),
    matches: matches,
    resultTitle: matches.length
      ? "Coincidieron en " + matches.length + (matches.length === 1 ? " plan" : " planes")
      : "Esta semana no coincidieron",
    restart: () => self.setState({ i: 0, mine: [] }),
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
          gap: "16px",
        }}
      >
        <Link
          href="/pregunta"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          ‹ Pregunta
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
            Coincidencias de la semana
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", lineHeight: "1.45", color: "#7A5A55" }}>
            Responde en privado. Ana solo verá los planes en los que los dos dijeron sí.
          </p>
        </div>
        {v.playing && (
          <>
            <div
              style={{ fontSize: "13px", fontWeight: "800", color: "#7A5A55", textAlign: "center" }}
            >
              {v.progress}
            </div>
            <div
              style={{
                flexGrow: "1",
                background: "#FFFFFF",
                borderRadius: "28px",
                boxShadow: "0 12px 30px -18px #3B2220",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "14px",
                padding: "24px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: "800",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "#A03A69",
                }}
              >
                ¿Te animas?
              </div>
              <div
                style={{
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: "700",
                  fontSize: "34px",
                  lineHeight: "1.1",
                }}
              >
                {v.card}
              </div>
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                type="button"
                className="ans"
                onClick={v.no}
                style={{ background: "#FFFFFF", color: "#3B2220", border: "2px solid #E3D3CC" }}
              >
                No por ahora
              </button>
              <button
                type="button"
                className="ans"
                onClick={v.yes}
                style={{ background: "#A03A69", color: "#FFFFFF", border: "2px solid #A03A69" }}
              >
                ¡Sí!
              </button>
            </div>
          </>
        )}
        {v.done && (
          <>
            <div
              style={{
                flexGrow: "1",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "14px",
                textAlign: "center",
                paddingTop: "12px",
              }}
            >
              <div
                className="pet"
                role="img"
                aria-label="Pancho feliz"
                style={{ width: "150px", height: "126px", borderRadius: "22px" }}
              ></div>
              <div
                style={{
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: "700",
                  fontSize: "26px",
                }}
              >
                {v.resultTitle}
              </div>
              <div
                style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px" }}
              >
                {v.matches.map((m, i0) => (
                  <Fragment key={i0}>
                    <span className="chip">{m}</span>
                  </Fragment>
                ))}
              </div>
              <div style={{ fontSize: "13px", color: "#7A5A55" }}>
                Ana ya respondió esta semana. Los no nunca se muestran.
              </div>
            </div>
            <button
              type="button"
              onClick={v.restart}
              style={{
                minHeight: "48px",
                borderRadius: "999px",
                border: "1px solid #E3D3CC",
                background: "#FFFFFF",
                fontFamily: "var(--font-nunito), sans-serif",
                fontWeight: "800",
                color: "#3B2220",
                cursor: "pointer",
              }}
            >
              Responder de nuevo
            </button>
            <Link
              href="/inicio"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "52px",
                borderRadius: "999px",
                background: "#A03A69",
                color: "#FFFFFF",
                fontWeight: "800",
                fontSize: "16px",
                textDecoration: "none",
              }}
            >
              Volver al inicio
            </Link>
          </>
        )}
      </div>
    </>
  );
}
