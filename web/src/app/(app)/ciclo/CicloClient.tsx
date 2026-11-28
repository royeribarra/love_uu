"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  addPeriodAction,
  deactivateCycleAction,
  deletePeriodAction,
  setSuggestCareAction,
} from "@/app/(app)/cuenta/acciones";
import { fullDateEs } from "@/lib/dates";
import { plural } from "@/lib/ui";

type Props = {
  today: string;
  periods: { id: string; start: string }[];
  next: string | null;
  daysUntil: number | null;
  avg: number;
  basedOn: number;
  suggest: boolean;
  partner: string;
  canSuggest: boolean;
};

const ERR = {
  date: "Elige una fecha que no sea futura y de este último año.",
  limit: "Llegaste al máximo de fechas guardadas. Borra alguna vieja.",
  error: "No se pudo guardar. Inténtalo otra vez.",
} as const;

export default function CicloClient(p: Props) {
  const router = useRouter();
  const [date, setDate] = useState(p.today);
  const [suggest, setSuggest] = useState(p.suggest);
  const [error, setError] = useState<string | null>(null);
  const [confirmOff, setConfirmOff] = useState(false);
  const [pending, start] = useTransition();

  function add() {
    setError(null);
    start(async () => {
      const res = await addPeriodAction(date).catch(() => "error" as const);
      if (res === "ok") router.refresh();
      else setError(ERR[res]);
    });
  }
  function remove(id: string) {
    start(async () => {
      if (await deletePeriodAction(id).catch(() => false)) router.refresh();
    });
  }
  function toggleSuggest(v: boolean) {
    setSuggest(v);
    start(async () => {
      await setSuggestCareAction(v).catch(() => setSuggest(!v));
    });
  }
  function off() {
    start(async () => {
      await deactivateCycleAction();
    });
  }

  return (
    <>
      <div>
        <h1
          style={{
            margin: 0,
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 700,
            fontSize: "30px",
            lineHeight: 1.05,
          }}
        >
          Registro de ciclo
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#7A5A55" }}>
          Activado · tus fechas están cifradas y solo tú las ves.
        </p>
      </div>

      <div style={{ background: "#E6DAD3", borderRadius: "20px", padding: "16px" }} role="status">
        {p.next ? (
          <>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 800,
                color: "#7A5A55",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              Próximo inicio previsto
            </div>
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: 700,
                fontSize: "24px",
                color: "#A03A69",
              }}
            >
              {fullDateEs(p.next)}
            </div>
            <div style={{ fontSize: "13px" }}>
              {p.daysUntil === 0 ? "Es hoy" : `En ${plural(p.daysUntil ?? 0, "día", "días")}`} ·
              ciclo de unos {p.avg} días
              {p.basedOn === 0 ? " (valor típico hasta tener más registros)" : ""}
            </div>
          </>
        ) : (
          <div style={{ fontSize: "14px" }}>Registra tu primer inicio para ver una estimación.</div>
        )}
        <div style={{ fontSize: "12px", color: "#7A5A55", marginTop: "6px" }}>
          Es solo una estimación para avisarte. No es un dato médico.
        </div>
      </div>

      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "20px",
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        <label htmlFor="inicio" style={{ fontSize: "13px", fontWeight: 700 }}>
          ¿Cuándo empezó tu último período?
        </label>
        <input
          id="inicio"
          type="date"
          value={date}
          max={p.today}
          onChange={(e) => setDate(e.target.value)}
          style={{
            height: "52px",
            borderRadius: "14px",
            border: "1px solid #E3D3CC",
            padding: "0 14px",
            fontFamily: "inherit",
            fontSize: "16px",
          }}
        />
        <button
          type="button"
          onClick={add}
          disabled={pending || !date}
          style={{
            minHeight: "48px",
            borderRadius: "999px",
            border: "none",
            background: "#A03A69",
            color: "#FFFFFF",
            fontFamily: "inherit",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          Registrar inicio
        </button>
        {error && (
          <div role="alert" style={{ fontWeight: 700, color: "#A33A2E", fontSize: "14px" }}>
            {error}
          </div>
        )}
      </div>

      {p.periods.length > 0 && (
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            padding: "8px 16px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {p.periods.slice(0, 12).map((x) => (
            <div
              key={x.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                minHeight: "44px",
                borderBottom: "1px solid #F0E6E1",
                fontSize: "15px",
              }}
            >
              <span>{fullDateEs(x.start)}</span>
              <button
                type="button"
                onClick={() => remove(x.id)}
                disabled={pending}
                aria-label={`Borrar ${fullDateEs(x.start)}`}
                style={{
                  background: "none",
                  border: "none",
                  color: "#7A5A55",
                  fontSize: "12px",
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
              >
                Borrar
              </button>
            </div>
          ))}
        </div>
      )}

      {p.canSuggest && (
        <label
          style={{
            display: "flex",
            gap: "10px",
            alignItems: "flex-start",
            fontSize: "14px",
            lineHeight: 1.4,
          }}
        >
          <input
            type="checkbox"
            checked={suggest}
            onChange={(e) => toggleSuggest(e.target.checked)}
            style={{
              width: "22px",
              height: "22px",
              accentColor: "#A03A69",
              flexShrink: 0,
              margin: 0,
            }}
          />
          <span>
            Sugiéreme activar «necesito cuidados» en esos días. {p.partner} solo verá «necesito
            cuidados» si tú lo activas, nunca tus fechas.
          </span>
        </label>
      )}

      <div style={{ marginTop: "auto" }}>
        {!confirmOff ? (
          <button
            type="button"
            onClick={() => setConfirmOff(true)}
            style={{
              width: "100%",
              minHeight: "48px",
              borderRadius: "999px",
              border: "1px solid #E3D3CC",
              background: "#FFFFFF",
              color: "#A33A2E",
              fontFamily: "inherit",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Desactivar y borrar mis fechas
          </button>
        ) : (
          <div
            role="alertdialog"
            aria-label="Confirmar"
            style={{ display: "flex", flexDirection: "column", gap: "8px" }}
          >
            <div style={{ fontWeight: 700, textAlign: "center" }}>
              Se borran todas tus fechas y no se pueden recuperar. ¿Seguro?
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                onClick={() => setConfirmOff(false)}
                disabled={pending}
                style={{
                  flex: 1,
                  minHeight: "48px",
                  borderRadius: "999px",
                  border: "1px solid #E3D3CC",
                  background: "#FFFFFF",
                  fontFamily: "inherit",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={off}
                disabled={pending}
                style={{
                  flex: 1,
                  minHeight: "48px",
                  borderRadius: "999px",
                  border: "none",
                  background: "#A33A2E",
                  color: "#FFFFFF",
                  fontFamily: "inherit",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Sí, borrar
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
