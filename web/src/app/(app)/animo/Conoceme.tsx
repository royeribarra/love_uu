"use client";

import Link from "next/link";
import { useState } from "react";
import { useStored } from "@/lib/useStored";
import { lenguajeKey } from "../lenguaje-amor/LenguajeClient";

/**
 * "Conóceme": preguntas para conocerse mejor. VISTA PREVIA: las respuestas se guardan
 * solo en este navegador (localStorage), por persona; «Conoce a…» (/pareja) las lee con el id de la pareja. Pendiente para Royer: guardarlas en la cuenta,
 * mostrarlas a la pareja y, con permiso, dárselas al coach con IA.
 */
export const conocemeKey = (userId: string) => `loveuu:conoceme:${userId}`;

export const PREGUNTAS = [
  { id: "comida", q: "¿Qué te gusta comer?", ph: "Tu comida favorita" },
  { id: "lugar", q: "¿Cuál es tu lugar favorito?", ph: "Un lugar que te haga feliz" },
  { id: "sueno", q: "¿Cuál es tu sueño?", ph: "Algo que quieras lograr" },
  { id: "cancion", q: "¿Qué canción te representa?", ph: "Una canción" },
  { id: "risa", q: "¿Qué te hace reír siempre?", ph: "Algo que nunca falla" },
  { id: "domingo", q: "¿Cómo te gusta pasar un domingo?", ph: "Tu plan ideal" },
] as const;

export function Conoceme({ partner, userId }: { partner: string; userId: string }) {
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useStored<Record<string, string>>(conocemeKey(userId), {});
  const [saved] = useStored<{ top?: string } | null>(lenguajeKey(userId), null);
  const test = saved?.top ?? null;

  function set(id: string, v: string) {
    setAnswers({ ...answers, [id]: v });
  }

  const answered = PREGUNTAS.filter((p) => (answers[p.id] ?? "").trim()).length;

  return (
    <>
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "20px",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="conoceme"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "14px 16px",
            border: "none",
            background: "transparent",
            fontFamily: "inherit",
            color: "#3B2220",
            cursor: "pointer",
            textAlign: "left",
            width: "100%",
            minHeight: "56px",
          }}
        >
          <span style={{ fontSize: "24px" }} aria-hidden="true">
            💬
          </span>
          <span style={{ flex: "1 1 auto" }}>
            <b style={{ fontSize: "15px", display: "block" }}>Conóceme</b>
            <span className="tiny">
              {answered} de {PREGUNTAS.length} respondidas · {partner} puede verlas
            </span>
          </span>
          <span style={{ fontWeight: 800, color: "#A03A69" }} aria-hidden="true">
            {open ? "⌃" : "⌄"}
          </span>
        </button>
        {open && (
          <div
            id="conoceme"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              padding: "0 16px 16px",
            }}
          >
            {PREGUNTAS.map((p) => (
              <div key={p.id} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <label htmlFor={`q-${p.id}`} style={{ fontSize: "13px", fontWeight: 800 }}>
                  {p.q}
                </label>
                <input
                  id={`q-${p.id}`}
                  type="text"
                  maxLength={120}
                  value={answers[p.id] ?? ""}
                  placeholder={p.ph}
                  onChange={(e) => set(p.id, e.target.value)}
                  style={{
                    height: "44px",
                    borderRadius: "12px",
                    border: "1px solid #E3D3CC",
                    background: "#F5EEEA",
                    padding: "0 12px",
                    fontFamily: "inherit",
                    fontSize: "15px",
                    color: "#3B2220",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            ))}
            <div className="tiny">
              Con tu permiso, el coach con IA también podrá usarlas para entenderte mejor.
            </div>
          </div>
        )}
      </div>
      <Link
        href="/lenguaje-amor"
        style={{
          background: "#FFFFFF",
          borderRadius: "20px",
          padding: "14px 16px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          textDecoration: "none",
          color: "#3B2220",
        }}
      >
        <span style={{ fontSize: "24px" }} aria-hidden="true">
          💌
        </span>
        <span style={{ flex: "1 1 auto" }}>
          <b style={{ fontSize: "15px", display: "block" }}>Test del lenguaje del amor</b>
          <span className="tiny">
            {test ? `Tu lenguaje: ${test}` : "5 min · descubre cómo te gusta recibir cariño"}
          </span>
        </span>
        <span style={{ fontWeight: 800, color: "#A03A69" }} aria-hidden="true">
          ›
        </span>
      </Link>
    </>
  );
}
