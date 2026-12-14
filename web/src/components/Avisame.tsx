"use client";

import { useState, useTransition } from "react";
import { requestFeatureAction } from "@/app/(app)/acciones";
import type { FeatureId } from "@/lib/proximamente-data";

/**
 * "Avísame cuando salga" para funciones que todavía no existen ("Muy pronto").
 * Se guarda en la cuenta (feature_requests). El equipo ve cuántos lo pidieron en
 * /admin/pedidos y, cuando la función sale, desde ahí se les avisa a todos con un push.
 */
export function Avisame({
  id,
  label = "Avísame cuando salga",
  tone = "pareja",
  requested,
}: {
  id: FeatureId;
  label?: string;
  tone?: "pareja" | "modoyo";
  /** Si ya lo pidió (viene de la base). */
  requested: boolean;
}) {
  const [on, setLocal] = useState(requested);
  const [, startTransition] = useTransition();
  function setOn() {
    setLocal(true);
    startTransition(async () => {
      if (!(await requestFeatureAction(id))) setLocal(false);
    });
  }
  const main = tone === "pareja" ? "#A03A69" : "#24464F";
  return (
    <button
      type="button"
      onClick={() => !on && setOn()}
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
