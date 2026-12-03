"use client";

import { useState } from "react";

/**
 * Botón de aprobar con un segundo paso: primero muestra qué se va a aprobar y recién
 * "Sí, aprobar" envía el formulario. Evita aprobar un pago por un toque sin querer.
 */
export function ConfirmApprove({ summary }: { summary: string }) {
  const [asking, setAsking] = useState(false);
  const base = {
    minHeight: "48px",
    borderRadius: "999px",
    fontFamily: "inherit",
    fontWeight: 800,
    cursor: "pointer",
  } as const;

  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        style={{ ...base, width: "100%", border: "none", background: "#A03A69", color: "#FFFFFF" }}
      >
        Ya lo vi en mi Yape · Aprobar
      </button>
    );
  }
  return (
    <div
      role="alertdialog"
      aria-label="Confirmar aprobación"
      style={{
        background: "#F7D5DC",
        borderRadius: "14px",
        padding: "12px",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
      }}
    >
      <div style={{ fontSize: "14px", fontWeight: 800 }}>{summary}</div>
      <div style={{ fontSize: "12px" }}>Se activa enseguida. No se puede deshacer desde aquí.</div>
      <div style={{ display: "flex", gap: "8px" }}>
        <button
          type="button"
          onClick={() => setAsking(false)}
          style={{
            ...base,
            flex: "1 1 0",
            border: "1px solid #E3D3CC",
            background: "#FFFFFF",
            color: "#3B2220",
          }}
        >
          Cancelar
        </button>
        <button
          type="submit"
          autoFocus
          style={{
            ...base,
            flex: "1 1 0",
            border: "none",
            background: "#A03A69",
            color: "#FFFFFF",
          }}
        >
          Sí, aprobar
        </button>
      </div>
    </div>
  );
}
