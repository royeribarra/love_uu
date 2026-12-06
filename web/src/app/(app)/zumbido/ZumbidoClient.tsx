"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { sendBuzzAction } from "@/app/actions";
import { BUZZ_PATTERNS, type BuzzPattern } from "@/lib/buzz";

const styles = `
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF}
.pet.cat{background-image:url(/mascota-gato.webp)}
.p2{background-position:50% 0%}
.tiny{font-size:12px;color:#7A5A55}
.pat{display:flex;flex-direction:column;align-items:flex-start;gap:8px;min-height:72px;border-radius:16px;padding:12px 14px;font-family:var(--font-nunito),sans-serif;font-size:15px;font-weight:800;color:#3B2220;cursor:pointer;text-align:left;box-sizing:border-box;background:#FFFFFF}
.pulses{display:flex;align-items:center;gap:4px;height:10px}
.pulses i{display:block;height:10px;border-radius:5px;background:#A03A69}
`;

const ERRORS = {
  limit: (p: string) => `Ya enviaste 5 seguidos. Espera a que ${p} responda.`,
  quiet: (p: string) => `${p} está en No molestar. Prueba más tarde.`,
  off: (p: string) => `${p} tiene los zumbidos desactivados.`,
  "no-partner": () => "No se pudo enviar el zumbido.",
} as const;

type Props = {
  partner: string;
  species: "dog" | "cat";
  initialLeft: number;
  quiet: string | null;
  receives: boolean;
  last: { pattern: BuzzPattern; time: string } | null;
};

export default function ZumbidoClient({
  partner,
  species,
  initialLeft,
  quiet,
  receives,
  last,
}: Props) {
  const [picked, setPicked] = useState<BuzzPattern>("toque");
  const [left, setLeft] = useState(initialLeft);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  function send() {
    start(async () => {
      const res = await sendBuzzAction(picked);
      if (res.ok) {
        setLeft(res.left);
        setStatus({
          ok: true,
          text:
            res.left === 0
              ? `Zumbido enviado. Espera a que ${partner} responda para enviar más.`
              : "Zumbido enviado · bzz bzz",
        });
        navigator.vibrate?.([...BUZZ_PATTERNS[picked].vibrate]);
      } else {
        if (res.reason === "limit") setLeft(0);
        setStatus({ ok: false, text: ERRORS[res.reason](partner) });
      }
    });
  }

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
            fontWeight: 800,
            textDecoration: "none",
          }}
        >
          ‹ Inicio
        </Link>
        <div>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "30px",
              lineHeight: 1.05,
            }}
          >
            Zumbido para {partner}
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#7A5A55" }}>
            Elige cómo quieres que vibre su celular.
          </p>
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}
        >
          {(Object.keys(BUZZ_PATTERNS) as BuzzPattern[]).map((id) => (
            <button
              key={id}
              type="button"
              className="pat"
              onClick={() => setPicked(id)}
              aria-pressed={id === picked}
              style={{ border: `2px solid ${id === picked ? "#A03A69" : "#E3D3CC"}` }}
            >
              <span>{BUZZ_PATTERNS[id].name}</span>
              <span className="pulses" aria-hidden="true">
                {BUZZ_PATTERNS[id].bars.map((w, i) => (
                  <i
                    key={i}
                    style={w === 0 ? { width: 10, background: "transparent" } : { width: w }}
                  />
                ))}
              </span>
            </button>
          ))}
        </div>
        <div
          style={{
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "14px",
          }}
        >
          <button
            type="button"
            onClick={send}
            disabled={pending || left === 0}
            style={{
              width: "172px",
              height: "172px",
              borderRadius: "50%",
              border: "none",
              background: "#A03A69",
              color: "#FFFFFF",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 600,
              fontSize: "20px",
              lineHeight: 1.2,
              cursor: pending || left === 0 ? "default" : "pointer",
              opacity: pending || left === 0 ? 0.6 : 1,
              boxShadow: "0 0 0 14px #F7D5DC, 0 0 0 28px #EFE6E1",
            }}
          >
            Toca
            <br />
            para zumbar
          </button>
          <div
            role="status"
            style={{
              fontWeight: 800,
              color: status?.ok ? "#A03A69" : "#A33A2E",
              marginTop: "18px",
              minHeight: "22px",
              textAlign: "center",
            }}
          >
            {status?.text}
          </div>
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
            className={`pet p2${species === "cat" ? " cat" : ""}`}
            role="img"
            aria-label="Tu mascota"
            style={{ width: "70px", height: "59px", borderRadius: "12px", flexShrink: 0 }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: "14px" }}>
              {last
                ? `${partner} te envió «${BUZZ_PATTERNS[last.pattern].name}» · ${last.time}`
                : `${partner} aún no te ha enviado zumbidos`}
            </div>
            <div className="tiny">
              {!receives
                ? `${partner} tiene los zumbidos desactivados.`
                : `Puedes enviar ${left} más seguidos.${quiet ? ` ${partner} no recibe zumbidos ${quiet.replace(/\.$/, "")}.` : ""}`}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
