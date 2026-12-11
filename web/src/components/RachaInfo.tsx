"use client";

import Link from "next/link";
import { useState } from "react";
import { Sheet, sheetCard, sheetPrimary, sheetTitle } from "./Sheet";

/** Estado de hoy para la racha: quién ya respondió la pregunta del día. */
export type RachaHoy = { mine: boolean; partner: boolean; partnerName: string } | null;

/**
 * «🔥 Racha de N días»: al tocarla explica cómo se mantiene y cómo van hoy.
 * Regla (lib/question.ts): suma 1 cuando los dos responden la pregunta del día; si un día
 * alguno no responde, vuelve a empezar.
 */
export function RachaInfo({ streak, hoy }: { streak: number; hoy?: RachaHoy }) {
  const [open, setOpen] = useState(false);
  const days = `${streak} ${streak === 1 ? "día" : "días"}`;
  const today = !hoy
    ? null
    : hoy.mine && hoy.partner
      ? { icon: "✅", text: "Hoy ya sumaron. ¡Mañana otra vez!", cta: false }
      : hoy.mine
        ? {
            icon: "⏳",
            text: `Ya respondiste. Falta ${hoy.partnerName} para sumar hoy.`,
            cta: false,
          }
        : hoy.partner
          ? {
              icon: "💬",
              text: `${hoy.partnerName} ya respondió. ¡Te toca para sumar hoy!`,
              cta: true,
            }
          : {
              icon: "⏰",
              text: "Hoy todavía no responden. Tienen hasta la medianoche.",
              cta: true,
            };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Racha de ${days}. ¿Cómo se mantiene?`}
        style={{
          border: "none",
          background: "transparent",
          padding: 0,
          fontFamily: "inherit",
          fontSize: "12px",
          color: "#7A5A55",
          cursor: "pointer",
          textDecoration: "underline dotted",
          textUnderlineOffset: "3px",
        }}
      >
        🔥 Racha de {days} ⓘ
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} label="Su racha">
        <h2 style={sheetTitle}>
          {streak ? `🔥 Llevan ${days} de racha` : "🔥 Empiecen su racha hoy"}
        </h2>
        <div style={{ ...sheetCard, fontSize: "14px", lineHeight: 1.5 }}>
          <div>
            <b>¿Cómo se mantiene?</b> Cada día respondan <b>los dos</b> la pregunta del día. Cuando
            responde el segundo, la racha suma 1 día.
          </div>
        </div>
        <div style={{ ...sheetCard, fontSize: "14px", lineHeight: 1.5 }}>
          <div>
            <b>¿Cuándo se pierde?</b> Si un día alguno de los dos no responde, la racha vuelve a
            empezar desde 0.
          </div>
        </div>
        {today && (
          <div
            role="status"
            style={{ ...sheetCard, fontSize: "14px", lineHeight: 1.5, background: "#FBEFF2" }}
          >
            <div>
              {today.icon} {today.text}
            </div>
          </div>
        )}
        {today?.cta && (
          <Link
            href="/pregunta"
            style={{
              ...sheetPrimary,
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            Responder la pregunta
          </Link>
        )}
      </Sheet>
    </>
  );
}
