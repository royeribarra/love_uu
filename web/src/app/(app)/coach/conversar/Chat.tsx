"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { coachClearAction, coachSendAction } from "@/app/(app)/modo-yo/acciones";
import { MAX_COACH_INPUT } from "@/lib/coach";

type Msg = { id: string; role: "user" | "assistant"; body: string };

const ERRORS = {
  limit: "Hoy hablamos mucho. Descansa y seguimos mañana.",
  unavailable: "El coach no está disponible ahora. Inténtalo en un momento.",
  plus: "El coach con IA es parte de Love uu Plus.",
  disabled: "El coach con IA llegará pronto.",
  empty: "Escribe algo primero.",
} as const;

export default function Chat({ initial }: { initial: Msg[] }) {
  const [msgs, setMsgs] = useState(initial);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs.length, pending]);

  function send() {
    const body = text.trim();
    if (!body || pending) return;
    setError(null);
    setText("");
    setMsgs((m) => [...m, { id: `tmp-${m.length}`, role: "user", body }]);
    start(async () => {
      const res = await coachSendAction(body).catch(() => null);
      if (res?.ok)
        setMsgs((m) => [...m, { id: `a-${m.length}`, role: "assistant", body: res.reply }]);
      else {
        setMsgs((m) => m.slice(0, -1)); // no se guardó: se quita de la vista
        setText(body);
        setError(res ? ERRORS[res.reason] : ERRORS.unavailable);
      }
    });
  }

  function clear() {
    start(async () => {
      await coachClearAction();
      setMsgs([]);
    });
  }

  return (
    <>
      <div
        aria-live="polite"
        style={{ display: "flex", flexDirection: "column", gap: "8px", minHeight: "240px" }}
      >
        {msgs.length === 0 && (
          <div className="card" style={{ fontSize: "14px", lineHeight: 1.5 }}>
            Cuéntame cómo estás hoy. Por ejemplo: «No dejo de revisar si se conectó».
          </div>
        )}
        {msgs.map((m) => (
          <div
            key={m.id}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "86%",
              background: m.role === "user" ? "#24464F" : "#FFFFFF",
              color: m.role === "user" ? "#FFFFFF" : "#24464F",
              borderRadius: m.role === "user" ? "18px 18px 6px 18px" : "18px 18px 18px 6px",
              padding: "10px 14px",
              fontSize: "15px",
              lineHeight: 1.45,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            {m.body}
          </div>
        ))}
        {pending && <div className="tiny">El coach está escribiendo…</div>}
        <div ref={end} />
      </div>
      {error && (
        <div role="alert" style={{ color: "#A33A2E", fontWeight: 700, fontSize: "14px" }}>
          {error}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        style={{ display: "flex", gap: "8px" }}
      >
        <label htmlFor="coach-msg" style={{ position: "absolute", left: "-9999px" }}>
          Mensaje para el coach
        </label>
        <input
          id="coach-msg"
          className="field"
          style={{ borderRadius: "999px", height: "48px" }}
          maxLength={MAX_COACH_INPUT}
          autoComplete="off"
          placeholder="Escribe aquí…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="pill main" disabled={pending || !text.trim()}>
          Enviar
        </button>
      </form>
      {msgs.length > 0 && (
        <button
          type="button"
          onClick={clear}
          disabled={pending}
          style={{
            alignSelf: "center",
            background: "none",
            border: "none",
            fontSize: "12px",
            color: "#5F6A6D",
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          Borrar esta conversación
        </button>
      )}
    </>
  );
}
