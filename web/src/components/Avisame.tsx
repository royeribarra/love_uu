"use client";

import { useStored } from "@/lib/useStored";

/**
 * "Avísame cuando salga" para funciones que todavía no existen ("Muy pronto").
 * VISTA PREVIA: se guarda solo en este navegador.
 * Pendiente para Royer: guardar quién pidió cada función y avisarle cuando salga
 * (y contar los pedidos para saber qué quiere más la gente).
 */
export function Avisame({
  id,
  label = "Avísame cuando salga",
  tone = "pareja",
}: {
  id: string;
  label?: string;
  tone?: "pareja" | "modoyo";
}) {
  const [on, setOn] = useStored<boolean>(`loveuu:avisame:${id}`, false);
  const main = tone === "pareja" ? "#A03A69" : "#24464F";
  return (
    <button
      type="button"
      onClick={() => setOn(true)}
      aria-pressed={on}
      style={{
        flexShrink: 0,
        alignSelf: "flex-start",
        minHeight: "40px",
        padding: "0 14px",
        borderRadius: "999px",
        fontFamily: "inherit",
        fontWeight: 800,
        fontSize: "13px",
        cursor: on ? "default" : "pointer",
        border: on ? "1px solid #E3D3CC" : `1px solid ${main}`,
        background: on ? "#FFFFFF" : main,
        color: on ? "#7A5A55" : "#FFFFFF",
      }}
    >
      {on ? "Te avisaremos ✓" : label}
    </button>
  );
}

/** Etiqueta "Muy pronto". */
export function MuyPronto() {
  return (
    <span
      style={{
        background: "#F7D5DC",
        color: "#A03A69",
        borderRadius: "999px",
        padding: "2px 8px",
        fontSize: "10px",
        fontWeight: 800,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        flexShrink: 0,
      }}
    >
      Muy pronto
    </span>
  );
}
