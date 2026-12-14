"use client";

import { useState, useTransition } from "react";
import { sendFeedbackAction } from "@/app/(app)/acciones";

/**
 * «Ayúdanos a mejorar»: una pregunta abierta al final de Yo. Los comentarios se guardan en la
 * base (feedback) y solo los lee el equipo en /admin/comentarios; la pareja nunca los ve.
 */
export function Mejorar({ me, partner }: { me: string; partner: string }) {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  function send() {
    const t = text.trim();
    if (!t || pending) return;
    setError(null);
    startTransition(async () => {
      const res = await sendFeedbackAction(t);
      if (res?.ok) {
        setText("");
        setSent(true);
      } else {
        setError(
          res?.reason === "rate"
            ? "Ya nos escribiste mucho hoy. ¡Gracias! Vuelve mañana."
            : "No se pudo enviar. Inténtalo de nuevo.",
        );
      }
    });
  }

  return (
    <section
      aria-labelledby="mejorar-titulo"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        borderTop: "1px solid #E3D3CC",
        padding: "14px 0 4px",
        marginTop: "6px",
      }}
    >
      <div>
        <b id="mejorar-titulo" style={{ fontSize: "15px", display: "block" }}>
          Ayúdanos a mejorar
        </b>
        <span className="tiny">Love uu lo hacemos con ustedes</span>
      </div>
      {sent ? (
        <>
          <div
            role="status"
            style={{
              background: "#FFFFFF",
              borderRadius: "14px",
              padding: "12px",
              textAlign: "center",
            }}
          >
            <div style={{ fontWeight: 800 }}>¡Gracias, {me}!</div>
            <div style={{ fontSize: "13px" }}>Lo leemos todo y nos ayuda muchísimo.</div>
          </div>
          <button
            type="button"
            onClick={() => setSent(false)}
            style={{
              minHeight: "40px",
              border: "none",
              background: "transparent",
              color: "#A03A69",
              fontFamily: "inherit",
              fontWeight: 800,
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            Escribir otro comentario
          </button>
        </>
      ) : (
        <>
          <label htmlFor="mejorar" style={{ fontSize: "14px", fontWeight: 700 }}>
            ¿Qué te gustaría que Love uu tuviera o hiciera mejor?
          </label>
          <textarea
            id="mejorar"
            rows={3}
            maxLength={1000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Cuéntanos lo que quieras: una idea, algo que no te gustó, algo que te encantó…"
            style={{
              borderRadius: "14px",
              border: "1px solid #E3D3CC",
              background: "#FFFFFF",
              padding: "10px 12px",
              fontFamily: "inherit",
              fontSize: "14px",
              color: "#3B2220",
              resize: "none",
              boxSizing: "border-box",
            }}
          />
          <button
            type="button"
            onClick={send}
            disabled={!text.trim() || pending}
            style={{
              minHeight: "44px",
              border: "2px solid #A03A69",
              borderRadius: "999px",
              background: "transparent",
              color: "#A03A69",
              fontFamily: "inherit",
              fontWeight: 800,
              fontSize: "15px",
              cursor: text.trim() ? "pointer" : "default",
              opacity: text.trim() ? 1 : 0.5,
            }}
          >
            Enviar
          </button>
          {error && (
            <div role="alert" style={{ fontSize: "13px", fontWeight: 800, color: "#A33A2E" }}>
              {error}
            </div>
          )}
          <div className="tiny">Solo lo lee el equipo de Love uu. {partner} no lo ve.</div>
        </>
      )}
    </section>
  );
}
