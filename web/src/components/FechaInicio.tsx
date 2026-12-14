"use client";

import { useState, useTransition } from "react";
import { answerProposalAction, cancelProposalAction, proposeAction } from "@/app/(app)/acciones";
import { fullDateEs } from "@/lib/dates";
import { Sheet, sheetCard, sheetInput, sheetPrimary, sheetSecondary, sheetTitle } from "./Sheet";

/**
 * El contador "247 días": al tocarlo se ve la fecha de inicio y se puede proponer otra.
 * La fecha cambia para los dos solo cuando el otro la acepta.
 * La propuesta se guarda en la base (couple_proposals); al aceptarla cambia couples.started_on.
 */

export function FechaInicio({
  label,
  startedOn,
  today,
  partnerId,
  partner,
  mine,
  theirs,
}: {
  label: string;
  startedOn: string;
  today: string;
  partnerId: string | null;
  partner: string;
  /** Fecha que propuse yo y que mi pareja aún no responde. */
  mine?: string;
  /** Fecha que propuso mi pareja. */
  theirs?: string;
}) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(startedOn);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const incoming = partnerId && theirs && theirs !== startedOn ? theirs : null;
  const outgoing = mine && mine !== startedOn ? mine : null;

  function answer(keep: boolean) {
    if (!incoming) return;
    const seen = incoming;
    startTransition(async () => {
      const res = await answerProposalAction("started_on", !keep, seen);
      if (!res?.ok) {
        setStatus(`${partner} cambió su propuesta. Revísala de nuevo.`);
        return;
      }
      setStatus(
        keep
          ? `Se mantiene el ${fullDateEs(startedOn)}. Le avisamos a ${partner}.`
          : `Listo: ahora cuentan desde el ${fullDateEs(seen)}.`,
      );
    });
  }
  function propose() {
    if (!date || date === startedOn || date > today) return;
    startTransition(async () => {
      const res = await proposeAction("started_on", date);
      setStatus(
        res?.ok
          ? `Le enviamos tu propuesta a ${partner}. La fecha cambia solo si la acepta.`
          : "Esa fecha no se puede usar.",
      );
    });
  }
  function cancel() {
    startTransition(async () => {
      await cancelProposalAction("started_on");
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
        aria-label={`Juntos hace ${label}. Ver o corregir la fecha de inicio`}
        style={{
          alignSelf: "flex-start",
          padding: 0,
          border: "none",
          background: "transparent",
          cursor: "pointer",
          fontFamily: "var(--font-fredoka), sans-serif",
          fontWeight: 700,
          fontSize: "56px",
          lineHeight: 1,
          color: "#A03A69",
          display: "flex",
          alignItems: "flex-start",
          gap: "4px",
          textAlign: "left",
        }}
      >
        {label}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} label="Fecha de inicio">
        <h2 style={sheetTitle}>Empezaron el {fullDateEs(startedOn)}</h2>
        {incoming && (
          <div style={sheetCard}>
            <div style={{ fontSize: "14px", lineHeight: 1.4 }}>
              <b>
                📅 {partner} dice que empezaron el {fullDateEs(incoming)}.
              </b>{" "}
              ¿Cuál es la correcta?
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                onClick={() => answer(false)}
                disabled={pending}
                style={{ ...sheetPrimary, flex: "1 1 0" }}
              >
                {fullDateEs(incoming).replace(/ de \d{4}$/, "")}
              </button>
              <button
                type="button"
                onClick={() => answer(true)}
                disabled={pending}
                style={{ ...sheetSecondary, flex: "1 1 0" }}
              >
                {fullDateEs(startedOn).replace(/ de \d{4}$/, "")}
              </button>
            </div>
          </div>
        )}
        {partnerId ? (
          outgoing ? (
            <div style={{ ...sheetCard, fontSize: "14px", lineHeight: 1.4 }}>
              <div>
                Propusiste el <b>{fullDateEs(outgoing)}</b>. Esperando que {partner} lo confirme.
              </div>
              <button type="button" onClick={cancel} disabled={pending} style={sheetSecondary}>
                Cancelar mi propuesta
              </button>
            </div>
          ) : (
            <>
              <label htmlFor="fecha-inicio" style={{ fontSize: "13px", fontWeight: 800 }}>
                {incoming
                  ? "¿Ninguna de las dos? Propón otra fecha"
                  : "¿No es correcta? Propón otra fecha"}
              </label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  id="fecha-inicio"
                  type="date"
                  value={date}
                  max={today}
                  onChange={(e) => setDate(e.target.value)}
                  style={sheetInput}
                />
                <button
                  type="button"
                  onClick={propose}
                  disabled={pending || !date || date === startedOn || date > today}
                  style={sheetSecondary}
                >
                  Enviar a {partner}
                </button>
              </div>
            </>
          )
        ) : (
          <div style={{ fontSize: "14px", lineHeight: 1.4 }}>
            Cuando tu pareja se una, podrá confirmarla o proponer otra.
          </div>
        )}
        {status && (
          <div role="status" style={{ fontSize: "13px", fontWeight: 800, color: "#2E6B3A" }}>
            {status}
          </div>
        )}
        <div style={{ fontSize: "12px", color: "#7A5A55" }}>
          La fecha cambia para los dos solo cuando el otro la acepta.
        </div>
      </Sheet>
    </>
  );
}
