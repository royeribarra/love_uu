"use client";

import { useState, type ReactNode } from "react";

/**
 * Sexo de la persona, para mostrar el registro de ciclo solo a quien le sirve.
 * Se guarda en la cuenta (`users.sex`) al enviar el perfil.
 */
export type Sexo = "mujer" | "hombre" | "nd";

export const SEXO_OPTIONS: [Sexo, string][] = [
  ["mujer", "Mujer"],
  ["hombre", "Hombre"],
  ["nd", "Prefiero no decirlo"],
];

export function SexoField({ initial }: { initial: Sexo | null }) {
  const [sexo, setSexo] = useState<Sexo | null>(initial);
  return (
    <div className="f">
      <span id="sexo-label" style={{ fontSize: "13px", fontWeight: 700 }}>
        Eres
      </span>
      <div role="radiogroup" aria-labelledby="sexo-label" style={{ display: "flex", gap: "6px" }}>
        {SEXO_OPTIONS.map(([k, label]) => {
          const on = sexo === k;
          return (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setSexo(k)}
              style={{
                flex: "1 1 0",
                minHeight: "48px",
                borderRadius: "14px",
                fontFamily: "inherit",
                fontWeight: 800,
                fontSize: "13px",
                cursor: "pointer",
                background: on ? "#A03A69" : "#FFFFFF",
                color: on ? "#FFFFFF" : "#3B2220",
                border: `2px solid ${on ? "#A03A69" : "#E3D3CC"}`,
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      <input type="hidden" name="sex" value={sexo ?? ""} />
      <div className="hint">Lo usamos para mostrarte opciones como el registro de ciclo.</div>
    </div>
  );
}

/** Muestra su contenido salvo que la persona haya elegido "Hombre". */
export function SoloSiCiclo({ sex, children }: { sex: Sexo | null; children: ReactNode }) {
  return sex === "hombre" ? null : <>{children}</>;
}
