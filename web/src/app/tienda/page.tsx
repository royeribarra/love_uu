"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { css } from "@/lib/css";

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.ben{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4}
.pack{flex:1 1 0;min-width:0;background:#FFFFFF;border-radius:18px;padding:12px 10px;display:flex;flex-direction:column;align-items:center;gap:2px;border:2px solid #E3D3CC;cursor:pointer;font-family:var(--font-nunito),sans-serif;color:#3B2220}
.tiny{font-size:12px;color:#7A5A55}
`;

type State = { pack?: number };

function useVals() {
  const [state, setRaw] = useState<State>({});
  const self = { state, setState: (s: State) => setRaw((p) => ({ ...p, ...s })) };

  const picked = (self.state && self.state.pack) || 250;
  const defs: [number, string][] = [
    [100, "S/ 4.90"],
    [250, "S/ 9.90"],
    [600, "S/ 19.90"],
  ];
  const packs = defs.map(([n, price]) => ({
    amount: n,
    price: price,
    on: n === picked,
    style: n === picked ? "border-color: #A03A69" : "border-color: #E3D3CC",
    pick: () => self.setState({ pack: n }),
  }));
  return { packs: packs, buyToast: "Listo: sumaste " + picked + " créditos (compra simulada)" };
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
          href="/recuerdos"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          ‹ Recuerdos
        </Link>
        <div
          style={{
            background: "#FFFFFF",
            border: "2px solid #A03A69",
            borderRadius: "24px",
            padding: "18px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: "10px",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: "800",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "#A03A69",
                }}
              >
                Membresía de pareja
              </div>
              <div
                style={{
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: "700",
                  fontSize: "26px",
                  lineHeight: "1.1",
                }}
              >
                Uno paga,
                <br />
                los dos disfrutan
              </div>
            </div>
            <div style={{ textAlign: "right", flexShrink: "0" }}>
              <div
                style={{
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: "700",
                  fontSize: "22px",
                  color: "#A03A69",
                }}
              >
                S/ 11.90
              </div>
              <div className="tiny">al mes</div>
            </div>
          </div>
          <div
            style={{
              background: "#F7D5DC",
              borderRadius: "12px",
              padding: "8px 12px",
              fontSize: "13px",
              fontWeight: "800",
            }}
          >
            O S/ 99.90 al año: ahorran 30 %
          </div>
          <div className="ben">
            <svg
              width="18"
              height="16"
              viewBox="0 0 20 18"
              aria-hidden="true"
              style={{ flexShrink: "0", marginTop: "2px" }}
            >
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              ></path>
            </svg>
            50 GB para sus recuerdos
          </div>
          <div className="ben">
            <svg
              width="18"
              height="16"
              viewBox="0 0 20 18"
              aria-hidden="true"
              style={{ flexShrink: "0", marginTop: "2px" }}
            >
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              ></path>
            </svg>
            Preguntas temáticas y 50 créditos de regalo al mes
          </div>
          <div className="ben">
            <svg
              width="18"
              height="16"
              viewBox="0 0 20 18"
              aria-hidden="true"
              style={{ flexShrink: "0", marginTop: "2px" }}
            >
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              ></path>
            </svg>
            Accesorios de temporada para su mascota
          </div>
          <div className="ben">
            <svg
              width="18"
              height="16"
              viewBox="0 0 20 18"
              aria-hidden="true"
              style={{ flexShrink: "0", marginTop: "2px" }}
            >
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              ></path>
            </svg>
            Coach con IA si algún día lo necesitan
          </div>
          <Link
            href="/suscripcion-lista"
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
            Suscribirnos
          </Link>
          <div className="tiny" style={{ textAlign: "center" }}>
            Cancela cuando quieras. Si se separan, nadie sigue pagando por el otro.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "20px",
            }}
          >
            Créditos
          </div>
          <div className="tiny">Para razas, accesorios, camitas y zumbidos especiales.</div>
          <div
            style={{ display: "flex", gap: "8px" }}
            role="group"
            aria-label="Paquetes de créditos"
          >
            {v.packs.map((p, i0) => (
              <Fragment key={i0}>
                <button
                  type="button"
                  className="pack"
                  onClick={p.pick}
                  style={css(p.style)}
                  aria-pressed={p.on}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-fredoka), sans-serif",
                      fontWeight: "700",
                      fontSize: "24px",
                      color: "#A03A69",
                    }}
                  >
                    {p.amount}
                  </span>
                  <span style={{ fontSize: "12px", fontWeight: "700" }}>créditos</span>
                  <span style={{ fontSize: "13px", fontWeight: "800" }}>{p.price}</span>
                </button>
              </Fragment>
            ))}
          </div>
          <button
            type="button"
            data-toast={v.buyToast}
            style={{
              minHeight: "48px",
              borderRadius: "999px",
              border: "1px solid #A03A69",
              background: "#FFFFFF",
              color: "#A03A69",
              fontFamily: "var(--font-nunito), sans-serif",
              fontWeight: "800",
              fontSize: "15px",
              cursor: "pointer",
            }}
          >
            Comprar créditos
          </button>
        </div>
        <div
          style={{
            background: "#E6DAD3",
            borderRadius: "18px",
            padding: "12px 14px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <div style={{ fontWeight: "800", fontSize: "14px" }}>
            Ejemplo: perro sin pelo · 150 créditos
          </div>
          <div className="tiny" style={{ color: "#3B2220" }}>
            Una raza nueva para Pancho. Se queda con ustedes aunque cancelen la membresía.
          </div>
        </div>
        <div className="tiny" style={{ marginTop: "auto", textAlign: "center" }}>
          El pago se hace con Google Play o App Store.
        </div>
      </div>
    </>
  );
}
