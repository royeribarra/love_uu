"use client";

import { useStored } from "@/lib/useStored";

/**
 * Recordatorios de fechas importantes (5 días y 1 día antes), en una fila corta.
 * VISTA PREVIA: la elección se guarda solo en este navegador.
 * Pendiente para Royer: guardarla por pareja y enviar el aviso push a los dos en esas fechas.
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

export function Recordatorios() {
  const [p, setP] = useStored<Pref>("loveuu:recordatorios-fechas", { d5: true, d1: true });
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
