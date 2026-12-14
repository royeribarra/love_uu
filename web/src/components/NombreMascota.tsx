"use client";

import { useState, useTransition } from "react";
import { answerProposalAction, cancelProposalAction, proposeAction } from "@/app/(app)/acciones";
import { Sheet, sheetCard, sheetInput, sheetPrimary, sheetSecondary, sheetTitle } from "./Sheet";

/**
 * Lápiz junto al nombre de la mascota. La mascota es de los dos, así que el nombre nuevo se
 * sugiere y cambia solo si la pareja dice que sí («Ana sugiere llamarlo Toby. ¿Te gusta?»).
 * La sugerencia se guarda en la base (couple_proposals); al aceptarla cambia pets.name.
 */

export function NombreMascota({
  name,
  partner,
  mine,
  theirs,
}: {
  name: string;
  partner: string;
  /** Nombre que sugerí yo y que mi pareja aún no responde. */
  mine?: string;
  /** Nombre que sugirió mi pareja. */
  theirs?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const incoming = theirs && theirs !== name ? theirs : null;
  const clean = draft.trim().slice(0, 20);

  function answer(accept: boolean) {
    if (!incoming) return;
    const seen = incoming;
    startTransition(async () => {
      const res = await answerProposalAction("pet_name", accept, seen);
      if (!res?.ok) {
        setStatus(`${partner} cambió su sugerencia. Revísala de nuevo.`);
        return;
      }
      setStatus(
        accept ? `¡Ahora se llama ${seen}!` : `Sigue llamándose ${name}. Le avisamos a ${partner}.`,
      );
    });
  }
  function suggest() {
    if (!clean || clean === name) return;
    startTransition(async () => {
      const res = await proposeAction("pet_name", clean);
      if (res?.ok) {
        setDraft("");
        setStatus(`Le enviamos tu sugerencia a ${partner}.`);
      } else setStatus("Ese nombre no se puede usar.");
    });
  }
  function cancel() {
    startTransition(async () => {
      await cancelProposalAction("pet_name");
      setStatus(null);
    });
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
                disabled={pending}
                style={{ ...sheetPrimary, flex: "1 1 0" }}
              >
                Sí, {incoming}
              </button>
              <button
                type="button"
                onClick={() => answer(false)}
                disabled={pending}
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
            <button type="button" onClick={cancel} disabled={pending} style={sheetSecondary}>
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
                disabled={pending || !clean || clean === name}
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
