"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addJournalAction, deleteJournalAction } from "@/app/(app)/modo-yo/acciones";
import { MOODS, MOOD_IDS, type Mood } from "@/lib/mood";
import { MAX_ENTRY } from "@/lib/modoyo";

type Entry = { id: string; dayNumber: number; mood: string | null; body: string };

export default function DiarioClient({ today, entries }: { today: number; entries: Entry[] }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<Mood | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function save() {
    if (!body.trim()) return setStatus("Escribe algo primero.");
    start(async () => {
      const ok = await addJournalAction({ body, mood }).catch(() => false);
      if (!ok) return setStatus("No se pudo guardar. Inténtalo otra vez.");
      setBody("");
      setMood(null);
      setStatus("Guardado en tu diario.");
      router.refresh();
    });
  }

  function remove(id: string) {
    start(async () => {
      if (await deleteJournalAction(id).catch(() => false)) router.refresh();
    });
  }

  return (
    <>
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <label
          htmlFor="hoy"
          style={{
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 600,
            fontSize: "18px",
          }}
        >
          Hoy, día {today}
        </label>
        <div
          role="group"
          aria-label="Cómo te sientes (opcional)"
          style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}
        >
          {MOOD_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={mood === id}
              onClick={() => setMood(mood === id ? null : id)}
              style={{
                minHeight: "36px",
                padding: "0 12px",
                borderRadius: "999px",
                border: `2px solid ${mood === id ? "#24464F" : "#D9DEDF"}`,
                background: mood === id ? "#24464F" : "#FFFFFF",
                color: mood === id ? "#FFFFFF" : "#24464F",
                fontFamily: "inherit",
                fontSize: "12px",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              {MOODS[id]}
            </button>
          ))}
        </div>
        <textarea
          id="hoy"
          className="field"
          rows={4}
          maxLength={MAX_ENTRY}
          placeholder="¿Qué te pasó hoy por la cabeza?"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <button type="button" className="pill main" onClick={save} disabled={pending}>
          Guardar
        </button>
        <div role="status" className="tiny" style={{ minHeight: "16px" }}>
          {status}
        </div>
      </div>

      {entries.length === 0 && (
        <div className="tiny" style={{ textAlign: "center" }}>
          Aún no hay entradas. Escribir aunque sean dos líneas ayuda.
        </div>
      )}
      {entries.map((e) => (
        <div
          key={e.id}
          className="card"
          style={{ display: "flex", flexDirection: "column", gap: "4px" }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div className="tiny" style={{ fontWeight: 800 }}>
              Día {e.dayNumber}
              {e.mood ? ` · ${e.mood}` : ""}
            </div>
            <button
              type="button"
              onClick={() => remove(e.id)}
              disabled={pending}
              aria-label={`Borrar la entrada del día ${e.dayNumber}`}
              style={{
                background: "none",
                border: "none",
                fontSize: "12px",
                color: "#5F6A6D",
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              Borrar
            </button>
          </div>
          <div
            style={{
              fontSize: "14px",
              lineHeight: 1.45,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            {e.body}
          </div>
        </div>
      ))}
    </>
  );
}
