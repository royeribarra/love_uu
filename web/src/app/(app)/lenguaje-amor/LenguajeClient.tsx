"use client";

import Link from "next/link";
import { useState } from "react";
import { useStored } from "@/lib/useStored";

/**
 * Test del lenguaje del amor (preguntas propias de Love uu, no el cuestionario oficial).
 * VISTA PREVIA: el resultado se guarda solo en este navegador (localStorage).
 * Pendiente para Royer: guardarlo en la cuenta y mostrárselo a la pareja si la persona quiere.
 */
export type Lang = "palabras" | "tiempo" | "detalles" | "ayuda" | "contacto";

export const LANGS: Record<Lang, { name: string; emoji: string; text: string }> = {
  palabras: {
    name: "Palabras de cariño",
    emoji: "💬",
    text: "Un «te quiero», un mensaje lindo o que reconozcan tus logros te llena el corazón.",
  },
  tiempo: {
    name: "Tiempo juntos",
    emoji: "⏳",
    text: "Lo que más te llega es la atención completa: conversar sin celular y planes solo para los dos.",
  },
  detalles: {
    name: "Detalles",
    emoji: "🎁",
    text: "No importa el precio: que se acuerden de ti con un detalle te hace sentir especial.",
  },
  ayuda: {
    name: "Ayuda",
    emoji: "🤝",
    text: "Que te echen una mano cuando estás con mucho que hacer es tu forma favorita de sentir amor.",
  },
  contacto: {
    name: "Contacto físico",
    emoji: "🫂",
    text: "Un abrazo, ir de la mano o un beso de buenos días te llegan más que mil palabras.",
  },
};

const PAIRS: [Lang, string, Lang, string][] = [
  [
    "palabras",
    "Que me digan lo mucho que me quieren",
    "contacto",
    "Un abrazo largo sin decir nada",
  ],
  [
    "tiempo",
    "Una tarde entera solo para los dos",
    "detalles",
    "Un detalle que me recuerde a la otra persona",
  ],
  [
    "ayuda",
    "Que me ayuden cuando estoy con mucho que hacer",
    "palabras",
    "Un mensaje lindo en medio del día",
  ],
  ["contacto", "Ir de la mano por la calle", "tiempo", "Una conversación larga y sin celular"],
  ["detalles", "Una sorpresa pequeña sin motivo", "ayuda", "Que me preparen algo rico"],
  ["palabras", "Que me digan qué admiran de mí", "tiempo", "Que planifiquen una salida conmigo"],
  ["contacto", "Un masaje después de un día pesado", "detalles", "Una carta escrita a mano"],
  [
    "ayuda",
    "Que resuelvan algo que me preocupaba",
    "contacto",
    "Quedarnos abrazados viendo una peli",
  ],
  ["tiempo", "Que me escuchen con toda su atención", "palabras", "Que me feliciten por mis logros"],
  [
    "detalles",
    "Que se acuerden de algo que mencioné hace tiempo",
    "ayuda",
    "Que me acompañen a hacer un trámite",
  ],
];

export const lenguajeKey = (userId: string) => `loveuu:lenguaje-amor:${userId}`;
export type LenguajeSaved = { picks: Lang[]; share: boolean; top: string };
type Saved = LenguajeSaved;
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

export default function LenguajeClient({ partner, userId }: { partner: string; userId: string }) {
  const [saved, setSaved] = useStored<Saved | null>(lenguajeKey(userId), null);
  const [step, setStep] = useState(-1);
  const [picks, setPicks] = useState<Lang[]>([]);
  const share = saved?.share ?? true;

  // Si ya hizo el test, se muestra su resultado guardado.
  const hasSaved = !!saved && saved.picks?.length === PAIRS.length;
  const view = step < 0 ? (hasSaved ? PAIRS.length : -1) : step;
  const shown = step < 0 && hasSaved ? saved!.picks : picks;

  const rank = (list: Lang[]) =>
    (Object.keys(LANGS) as Lang[])
      .map((l) => ({ l, n: list.filter((p) => p === l).length }))
      .sort((a, b) => b.n - a.n);
  const scores = rank(shown);
  const top = scores[0]?.l ?? "contacto";

  function choose(l: Lang) {
    const next = [...picks.slice(0, view), l];
    setPicks(next);
    if (view + 1 >= PAIRS.length) {
      setSaved({ picks: next, share, top: LANGS[rank(next)[0].l].name });
    }
    setStep(view + 1);
  }

  function toggleShare() {
    if (saved) setSaved({ ...saved, share: !share });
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
