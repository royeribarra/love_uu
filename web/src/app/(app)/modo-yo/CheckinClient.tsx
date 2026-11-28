"use client";

import { useState, useTransition } from "react";
import { checkinAction } from "@/app/(app)/modo-yo/acciones";
import { MOODS, MOOD_IDS, type Mood } from "@/lib/mood";

export default function CheckinClient({ initial }: { initial: Mood | null }) {
  const [mood, setMood] = useState(initial);
  const [status, setStatus] = useState<string | null>(null);
  const [, start] = useTransition();

  function pick(m: Mood) {
    const prev = mood;
    setMood(m);
    start(async () => {
      const ok = await checkinAction(m).catch(() => false);
      if (ok) setStatus("Check-in guardado. Un día a la vez.");
      else {
        setMood(prev);
        setStatus("No se pudo guardar. Revisa tu conexión.");
      }
    });
  }

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div
        style={{ fontFamily: "var(--font-fredoka), sans-serif", fontWeight: 600, fontSize: "18px" }}
      >
        ¿Cómo te sientes hoy?
      </div>
      <div
        role="group"
        aria-label="Cómo te sientes hoy"
        style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "6px" }}
      >
        {MOOD_IDS.map((id) => {
          const on = id === mood;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => pick(id)}
              style={{
                minHeight: "44px",
                borderRadius: "12px",
                border: `2px solid ${on ? "#24464F" : "#D9DEDF"}`,
                background: on ? "#24464F" : "#FFFFFF",
                color: on ? "#FFFFFF" : "#24464F",
                fontFamily: "inherit",
                fontSize: "12px",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              {MOODS[id]}
            </button>
          );
        })}
      </div>
      <div role="status" className="tiny" style={{ minHeight: "16px" }}>
        {status}
      </div>
    </div>
  );
}
