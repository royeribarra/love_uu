"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveAboutMeAction } from "@/app/(app)/acciones";
import { PREGUNTAS } from "@/lib/conoceme-preguntas";
import { LANGS, type Lang } from "@/lib/lenguaje-data";

/**
 * "Conóceme": preguntas para conocerse mejor. Las respuestas se guardan en la cuenta (about_me)
 * al salir de cada casilla, y la pareja las ve en «Conoce a…» (/pareja).
 * Pendiente: con permiso, dárselas al coach con IA.
 */
export { PREGUNTAS };

export function Conoceme({
  partner,
  initial,
  lenguaje,
}: {
  partner: string;
  /** Respuestas guardadas en la cuenta. */
  initial: Record<string, string>;
  /** Mi lenguaje del amor, si ya hice el test. */
  lenguaje: Lang | null;
}) {
  const [open, setOpen] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  // Desde «Conoce a…» se llega con /animo#conoceme: se abre y se muestra.
  useEffect(() => {
    if (window.location.hash !== "#conoceme") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depende del hash, que solo existe en el navegador
    setOpen(true);
    card.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  const [answers, setAnswers] = useState<Record<string, string>>(initial);
  const saved = useRef<Record<string, string>>(initial);
  const [, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);
  function save(id: string) {
    const v = (answers[id] ?? "").trim();
    if (v === (saved.current[id] ?? "")) return;
    startTransition(async () => {
      const ok = await saveAboutMeAction(id, v);
      if (ok) saved.current = { ...saved.current, [id]: v };
      setStatus(ok ? "Guardado ✓" : "No se pudo guardar. Inténtalo de nuevo.");
    });
  }
  const test = lenguaje ? LANGS[lenguaje].name : null;

  function set(id: string, v: string) {
    setAnswers({ ...answers, [id]: v });
  }

  const answered = PREGUNTAS.filter((p) => (answers[p.id] ?? "").trim()).length;

  return (
    <>
      <div
        ref={card}
        style={{
          background: "#FFFFFF",
          borderRadius: "20px",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          scrollMarginTop: "16px",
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
                  onBlur={() => save(p.id)}
                  onKeyDown={(e) => e.key === "Enter" && save(p.id)}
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
            {status && (
              <div role="status" className="tiny" style={{ fontWeight: 800 }}>
                {status}
              </div>
            )}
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
