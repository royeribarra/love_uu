"use client";

import { useState, useTransition } from "react";
import { saveDateRemindersAction } from "@/app/(app)/acciones";
import type { DateReminderPrefs } from "@/lib/date-reminders";

/**
 * Recordatorios de fechas importantes (5 días y 1 día antes), en una fila corta.
 * La elección es de la pareja (date_reminder_prefs) y el cron manda los avisos a los dos.
 */
type Pref = { d5: boolean; d1: boolean };

const chk = {
  display: "flex",
  alignItems: "center",
  gap: "4px",
  fontWeight: 700,
  minHeight: "36px",
  cursor: "pointer",
} as const;
const box = { width: "18px", height: "18px", accentColor: "#A03A69", margin: 0 } as const;

export function Recordatorios({ initial }: { initial: DateReminderPrefs }) {
  const [p, setLocal] = useState<Pref>({ d5: initial.fiveDays, d1: initial.oneDay });
  const [, startTransition] = useTransition();
  function setP(next: Pref) {
    setLocal(next);
    startTransition(async () => {
      if (!(await saveDateRemindersAction(next.d5, next.d1))) setLocal(p); // no se guardó
    });
  }
  return (
    <div
      role="group"
      aria-label="Recordatorios de nuestras fechas"
      style={{
        background: "#FFFFFF",
        borderRadius: "16px",
        padding: "4px 10px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        flexWrap: "wrap",
        fontSize: "12px",
      }}
    >
      <span style={{ fontWeight: 800 }}>🔔 Recordarnos</span>
      <label style={chk}>
        <input type="checkbox" checked={p.d5} onChange={(e) => setP({ ...p, d5: e.target.checked })} style={box} />
        5 días antes
      </label>
      <label style={chk}>
        <input type="checkbox" checked={p.d1} onChange={(e) => setP({ ...p, d1: e.target.checked })} style={box} />
        1 día antes
      </label>
    </div>
  );
}
