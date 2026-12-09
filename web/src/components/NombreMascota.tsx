"use client";

import { useState } from "react";
import { useStored } from "@/lib/useStored";
import { Sheet, sheetCard, sheetInput, sheetPrimary, sheetSecondary, sheetTitle } from "./Sheet";

/**
 * Lápiz junto al nombre de la mascota. La mascota es de los dos, así que el nombre nuevo se
 * sugiere y cambia solo si la pareja dice que sí («Ana sugiere llamarlo Toby. ¿Te gusta?»).
 * VISTA PREVIA: la sugerencia se guarda solo en este navegador (por persona). Pendiente para
 * Royer: guardarla en la base, avisarle a la pareja y cambiar pets.name si la acepta.
 */
export const nombreKey = (userId: string) => `loveuu:nombre-sugerido:${userId}`;
const key = nombreKey;

export function NombreMascota({
  name,
  userId,
  partnerId,
  partner,
}: {
  name: string;
  userId: string;
  partnerId: string;
  partner: string;
}) {
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useStored<string | null>(key(userId), null);
  const [theirs, setTheirs] = useStored<string | null>(key(partnerId), null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const incoming = theirs && theirs !== name ? theirs : null;
  const clean = draft.trim().slice(0, 20);

  function answer(accept: boolean) {
    setTheirs(null);
    setStatus(
      accept
        ? `¡Ahora se llama ${incoming}! (Vista previa: el cambio real lo conecta Royer).`
        : `Sigue llamándose ${name}. Le avisamos a ${partner}.`,
    );
  }

  function suggest() {
    if (!clean || clean === name) return;
    setMine(clean);
    setDraft("");
    setStatus(`Le enviamos tu sugerencia a ${partner}.`);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setStatus(null);
          setOpen(true);
        }}
        aria-label={incoming ? `Cambiar el nombre. ${partner} sugirió uno` : "Cambiar el nombre"}
        style={{
          position: "relative",
          border: "none",
          background: "transparent",
          padding: "4px 6px",
          fontSize: "15px",
          cursor: "pointer",
          minWidth: "32px",
          minHeight: "32px",
        }}
      >
        ✏️
        {incoming && (
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              right: "2px",
              top: "2px",
              width: "9px",
              height: "9px",
              borderRadius: "50%",
              background: "#E8697D",
            }}
          />
        )}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} label="Nombre de la mascota">
        <h2 style={sheetTitle}>El nombre de {name}</h2>
        {incoming && (
          <div style={sheetCard}>
            <div style={{ fontSize: "14px", lineHeight: 1.4 }}>
              <b>
                🐾 {partner} sugiere llamarlo «{incoming}».
              </b>{" "}
              ¿Te gusta?
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                onClick={() => answer(true)}
                style={{ ...sheetPrimary, flex: "1 1 0" }}
              >
                Sí, {incoming}
              </button>
              <button
                type="button"
                onClick={() => answer(false)}
                style={{ ...sheetSecondary, flex: "1 1 0" }}
              >
                Mantener {name}
              </button>
            </div>
          </div>
        )}
        {mine && mine !== name ? (
          <div style={{ ...sheetCard, fontSize: "14px", lineHeight: 1.4 }}>
            <div>
              Sugeriste <b>«{mine}»</b>. Esperando que {partner} responda.
            </div>
            <button type="button" onClick={() => setMine(null)} style={sheetSecondary}>
              Cancelar mi sugerencia
            </button>
          </div>
        ) : (
          <>
            <label htmlFor="nombre-nuevo" style={{ fontSize: "13px", fontWeight: 800 }}>
              {incoming ? "O sugiere otro nombre" : "Sugiere otro nombre"}
            </label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                id="nombre-nuevo"
                type="text"
                maxLength={20}
                placeholder="Por ejemplo: Rocky"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && suggest()}
                style={sheetInput}
              />
              <button
                type="button"
                onClick={suggest}
                disabled={!clean || clean === name}
                style={sheetSecondary}
              >
                Sugerir a {partner}
              </button>
            </div>
          </>
        )}
        {status && (
          <div role="status" style={{ fontSize: "13px", fontWeight: 800, color: "#2E6B3A" }}>
            {status}
          </div>
        )}
        <div style={{ fontSize: "12px", color: "#7A5A55" }}>
          {name} es de los dos: el nombre cambia solo si el otro dice que sí.
        </div>
      </Sheet>
    </>
  );
}
