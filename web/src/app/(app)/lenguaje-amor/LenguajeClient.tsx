"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { saveLoveLanguageAction, setLoveLanguageShareAction } from "@/app/(app)/acciones";
import { LANGS, PAIRS, rankLangs, type Lang } from "@/lib/lenguaje-data";
import type { LenguajeResult } from "@/lib/lenguaje";
export { LANGS, type Lang };

/**
 * Test del lenguaje del amor (preguntas propias de Love uu, no el cuestionario oficial).
 * El resultado se guarda en la cuenta (love_language); la pareja lo ve solo si la persona
 * activa «Mostrarle mi resultado». Las preguntas y el cálculo están en lib/lenguaje.
 */
const btn = {
  minHeight: "52px",
  borderRadius: "999px",
  border: "none",
  background: "#A03A69",
  color: "#FFFFFF",
  fontFamily: "inherit",
  fontWeight: 800,
  fontSize: "16px",
  cursor: "pointer",
} as const;

export default function LenguajeClient({
  partner,
  initial,
}: {
  partner: string;
  /** Resultado guardado en la cuenta, si ya hizo el test. */
  initial: LenguajeResult | null;
}) {
  const [saved, setSaved] = useState<LenguajeResult | null>(initial);
  const [, startTransition] = useTransition();
  const [step, setStep] = useState(-1);
  const [picks, setPicks] = useState<Lang[]>([]);
  const share = saved?.share ?? true;

  // Si ya hizo el test, se muestra su resultado guardado.
  const hasSaved = !!saved && saved.picks?.length === PAIRS.length;
  const view = step < 0 ? (hasSaved ? PAIRS.length : -1) : step;
  const shown = step < 0 && hasSaved ? saved!.picks : picks;

  const scores = rankLangs(shown);
  const top = scores[0]?.l ?? "contacto";

  function choose(l: Lang) {
    const next = [...picks.slice(0, view), l];
    setPicks(next);
    if (view + 1 >= PAIRS.length) {
      setSaved({ picks: next, share, top: rankLangs(next)[0].l });
      startTransition(async () => {
        const r = await saveLoveLanguageAction(next); // el servidor valida y calcula el resultado
        if (r) setSaved(r);
      });
    }
    setStep(view + 1);
  }

  function toggleShare() {
    if (!saved) return;
    const next = !share;
    setSaved({ ...saved, share: next });
    startTransition(async () => {
      if (!(await setLoveLanguageShareAction(next))) setSaved({ ...saved, share });
    });
  }

  return (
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
        href="/animo"
        style={{
          alignSelf: "flex-start",
          minHeight: "44px",
          display: "flex",
          alignItems: "center",
          fontWeight: 800,
          textDecoration: "none",
          color: "#A03A69",
        }}
      >
        ‹ Yo
      </Link>

      {view < 0 && (
        <>
          <div style={{ fontSize: "54px", textAlign: "center" }} aria-hidden="true">
            💌
          </div>
          <h1 style={titleStyle}>¿Cuál es tu lenguaje del amor?</h1>
          <p
            style={{
              margin: 0,
              fontSize: "15px",
              lineHeight: 1.5,
              textAlign: "center",
              color: "#7A5A55",
            }}
          >
            Hay cinco formas en que solemos dar y recibir cariño. Elige en cada pregunta la opción
            que más te llega. Son {PAIRS.length} preguntas y no hay respuestas malas.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", justifyContent: "center" }}>
            {(Object.keys(LANGS) as Lang[]).map((l) => (
              <span
                key={l}
                style={{
                  background: "#FFFFFF",
                  borderRadius: "999px",
                  padding: "6px 10px",
                  fontSize: "13px",
                  fontWeight: 700,
                }}
              >
                {LANGS[l].emoji} {LANGS[l].name}
              </span>
            ))}
          </div>
          <button type="button" style={{ ...btn, marginTop: "auto" }} onClick={() => setStep(0)}>
            Empezar el test
          </button>
        </>
      )}

      {view >= 0 && view < PAIRS.length && (
        <>
          <div className="tiny" style={{ fontWeight: 800, fontSize: "12px", color: "#7A5A55" }}>
            Pregunta {view + 1} de {PAIRS.length}
          </div>
          <div
            role="progressbar"
            aria-valuenow={view + 1}
            aria-valuemin={1}
            aria-valuemax={PAIRS.length}
            style={{
              height: "10px",
              borderRadius: "5px",
              background: "#E3D3CC",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${((view + 1) / PAIRS.length) * 100}%`,
                height: "100%",
                background: "#A03A69",
              }}
            />
          </div>
          <h1 style={{ ...titleStyle, fontSize: "24px", textAlign: "left", fontWeight: 600 }}>
            ¿Qué te hace sentir más querido o querida?
          </h1>
          <Option
            emoji={LANGS[PAIRS[view][0]].emoji}
            text={PAIRS[view][1]}
            onClick={() => choose(PAIRS[view][0])}
          />
          <div style={{ textAlign: "center", fontWeight: 800, color: "#7A5A55" }}>o</div>
          <Option
            emoji={LANGS[PAIRS[view][2]].emoji}
            text={PAIRS[view][3]}
            onClick={() => choose(PAIRS[view][2])}
          />
          {view > 0 && (
            <button
              type="button"
              onClick={() => setStep(view - 1)}
              style={{
                alignSelf: "center",
                minHeight: "44px",
                background: "transparent",
                border: "none",
                color: "#7A5A55",
                fontFamily: "inherit",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              ‹ Pregunta anterior
            </button>
          )}
          <div
            style={{ marginTop: "auto", textAlign: "center", fontSize: "12px", color: "#7A5A55" }}
          >
            Responde por instinto: lo primero que sientas.
          </div>
        </>
      )}

      {view >= PAIRS.length && (
        <>
          <div style={{ textAlign: "center", fontSize: "46px" }} aria-hidden="true">
            {LANGS[top].emoji}
          </div>
          <div
            style={{
              textAlign: "center",
              fontSize: "12px",
              color: "#7A5A55",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Tu lenguaje principal
          </div>
          <h1 style={{ ...titleStyle, color: "#A03A69", fontSize: "30px" }}>{LANGS[top].name}</h1>
          <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.5, textAlign: "center" }}>
            {LANGS[top].text}
          </p>
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: "20px",
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            {scores.map(({ l, n }) => {
              const pct = Math.round((n / PAIRS.length) * 100);
              return (
                <div key={l}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "13px",
                      fontWeight: 800,
                    }}
                  >
                    <span>
                      {LANGS[l].emoji} {LANGS[l].name}
                    </span>
                    <span>{pct} %</span>
                  </div>
                  <div
                    style={{
                      height: "10px",
                      borderRadius: "5px",
                      background: "#E3D3CC",
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ width: `${pct}%`, height: "100%", background: "#A03A69" }} />
                  </div>
                </div>
              );
            })}
          </div>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              background: "#F7D5DC",
              borderRadius: "16px",
              padding: "12px 14px",
              fontSize: "14px",
              fontWeight: 800,
              minHeight: "48px",
            }}
          >
            Mostrarle mi resultado a {partner}
            <input
              type="checkbox"
              checked={share}
              onChange={toggleShare}
              style={{ width: "24px", height: "24px", accentColor: "#A03A69" }}
            />
          </label>
          <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "8px" }}>
            <Link
              href="/animo"
              style={{
                ...btn,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textDecoration: "none",
              }}
            >
              Listo
            </Link>
            <button
              type="button"
              onClick={() => {
                setPicks([]);
                setStep(0);
              }}
              style={{
                ...btn,
                background: "transparent",
                color: "#7A5A55",
                border: "1px solid #E3D3CC",
              }}
            >
              Hacer el test otra vez
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const titleStyle = {
  margin: 0,
  fontFamily: "var(--font-fredoka), sans-serif",
  fontWeight: 700,
  fontSize: "28px",
  lineHeight: 1.15,
  textAlign: "center",
} as const;

function Option({ emoji, text, onClick }: { emoji: string; text: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        width: "100%",
        textAlign: "left",
        background: "#FFFFFF",
        border: "2px solid #E3D3CC",
        borderRadius: "18px",
        padding: "16px",
        fontFamily: "inherit",
        fontSize: "15px",
        lineHeight: 1.4,
        color: "#3B2220",
        cursor: "pointer",
        minHeight: "64px",
      }}
    >
      <span style={{ fontSize: "26px" }} aria-hidden="true">
        {emoji}
      </span>
      <span>{text}</span>
    </button>
  );
}
