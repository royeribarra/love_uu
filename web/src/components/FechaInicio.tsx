"use client";

import { useState } from "react";
import { fullDateEs } from "@/lib/dates";
import { useStored } from "@/lib/useStored";
import { Sheet, sheetCard, sheetInput, sheetPrimary, sheetSecondary, sheetTitle } from "./Sheet";

/**
 * El contador "247 días": al tocarlo se ve la fecha de inicio y se puede proponer otra.
 * La fecha cambia para los dos solo cuando el otro la acepta.
 * VISTA PREVIA: la propuesta se guarda solo en este navegador (por persona, para poder probarlo
 * entrando con los dos perfiles). Pendiente para Royer: guardar la propuesta en la base,
 * avisarle a la pareja y, si la acepta, cambiar couples.started_on.
 */
const key = (userId: string) => `loveuu:fecha-propuesta:${userId}`;

export function FechaInicio({
  label,
  startedOn,
  today,
  userId,
  partnerId,
  partner,
}: {
  label: string;
  startedOn: string;
  today: string;
  userId: string;
  partnerId: string | null;
  partner: string;
}) {
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useStored<string | null>(key(userId), null);
  const [theirs, setTheirs] = useStored<string | null>(key(partnerId ?? "nadie"), null);
  const [date, setDate] = useState(startedOn);
  const [status, setStatus] = useState<string | null>(null);
  const incoming = partnerId && theirs && theirs !== startedOn ? theirs : null;
  const outgoing = mine && mine !== startedOn ? mine : null;

  function answer(keep: boolean) {
    setTheirs(null);
    setStatus(
      keep
        ? `Se mantiene el ${fullDateEs(startedOn)}. Le avisamos a ${partner}.`
        : `Listo: ahora cuentan desde el ${fullDateEs(incoming!)}. (Vista previa: el cambio real lo conecta Royer).`,
    );
  }

  function propose() {
    if (!date || date === startedOn || date > today) return;
    setMine(date);
    setStatus(`Le enviamos tu propuesta a ${partner}. La fecha cambia solo si la acepta.`);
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
        {incoming && (
          <span
            aria-hidden="true"
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: "#E8697D",
              marginTop: "6px",
              flexShrink: 0,
            }}
          />
        )}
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
                style={{ ...sheetPrimary, flex: "1 1 0" }}
              >
                {fullDateEs(incoming).replace(/ de \d{4}$/, "")}
              </button>
              <button
                type="button"
                onClick={() => answer(true)}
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
              <button type="button" onClick={() => setMine(null)} style={sheetSecondary}>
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
                  disabled={!date || date === startedOn || date > today}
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
