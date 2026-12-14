"use client";

import { SEXO_OPTIONS, SoloSiCiclo, type Sexo } from "@/components/Sexo";
import Link from "next/link";
import { useState, useTransition } from "react";
import { setSexAction, updateSettingsAction } from "@/app/(app)/acciones";
import { signOutAction } from "@/app/actions";
import { InstallRow } from "@/components/InstallApp";
import { PushRow } from "@/components/PushRow";
import { hourLabel, type SettingsPatch } from "@/lib/settings";

const styles = `
.sec{font-size:12px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#7A5A55;margin-top:4px}
.box{background:#FFFFFF;border-radius:18px;display:flex;flex-direction:column}
.it{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:50px;padding:0 14px;border-bottom:1px solid #F0E6E1;font-size:15px;text-decoration:none;color:#3B2220}
.it:last-child{border-bottom:none}
.it span.v{font-size:13px;color:#7A5A55;font-weight:700}
.it input[type=checkbox]{width:22px;height:22px;accent-color:#A03A69;flex-shrink:0}
.it select{font:inherit;font-size:14px;font-weight:700;color:#3B2220;border:1px solid #E3D3CC;border-radius:10px;background:#FFFFFF;padding:6px 8px}
.it select:disabled{opacity:.5}
`;

const HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);

type Values = Required<SettingsPatch>;

function HourSelect(props: {
  id: string;
  value: string;
  disabled?: boolean;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <select
      id={props.id}
      aria-label={props.label}
      value={props.value}
      disabled={props.disabled}
      onChange={(e) => props.onChange(e.target.value)}
    >
      {!HOURS.includes(props.value) && (
        <option value={props.value}>{hourLabel(props.value)}</option>
      )}
      {HOURS.map((h) => (
        <option key={h} value={h}>
          {hourLabel(h)}
        </option>
      ))}
    </select>
  );
}

export default function AjustesClient({
  partner,
  initial,
  vapidKey,
  plan,
  closed,
  waiting,
  cycleOn,
  sex,
}: {
  partner: string;
  initial: Values;
  vapidKey: string;
  plan: string;
  closed: boolean;
  /** Aún sin pareja: no hay espacio que cerrar. */
  waiting: boolean;
  cycleOn: boolean;
  /** Para mostrar el registro de ciclo (no se muestra si eligió "Hombre"). */
  sex: Sexo | null;
}) {
  const [v, setV] = useState(initial);
  const [sexo, setSexo] = useState<Sexo | null>(sex);
  function chooseSex(next: Sexo) {
    const prev = sexo;
    setSexo(next);
    start(async () => {
      if (!(await setSexAction(next))) {
        setSexo(prev);
        setStatus("No se pudo guardar. Inténtalo de nuevo.");
      }
    });
  }
  const [status, setStatus] = useState<string | null>(null);
  const [, start] = useTransition();
  const quietOn = v.dndStart !== v.dndEnd;

  function set(patch: SettingsPatch) {
    const prev = v;
    setV({ ...v, ...patch });
    start(async () => {
      const ok = await updateSettingsAction(patch).catch(() => false);
      if (ok) setStatus("Guardado");
      else {
        setV(prev);
        setStatus("No se pudo guardar. Revisa tu conexión.");
      }
    });
  }

  return (
    <>
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "28px 20px 20px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <Link
          href={closed ? "/modo-yo" : "/animo"}
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: 800,
            textDecoration: "none",
          }}
        >
          ‹ {closed ? "Modo yo" : "Yo"}
        </Link>
        <h1
          style={{
            margin: "0 0 4px",
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 700,
            fontSize: "28px",
            lineHeight: 1.05,
          }}
        >
          Ajustes y privacidad
        </h1>

        <div className="sec">Avisos</div>
        <div className="box">
          <PushRow publicKey={vapidKey} />
          <InstallRow />
          {/* En Modo yo no hay pregunta del día ni zumbidos: no se muestran esos ajustes. */}
          {!closed && (
            <>
              <div className="it">
                <label htmlFor="qt">Pregunta del día</label>
                <HourSelect
                  id="qt"
                  label="Hora del aviso de la pregunta"
                  value={v.questionTime}
                  onChange={(questionTime) => set({ questionTime })}
                />
              </div>
              <div className="it">
                <label htmlFor="zb">Recibir zumbidos</label>
                <input
                  id="zb"
                  type="checkbox"
                  checked={v.receiveBuzz}
                  onChange={(e) => set({ receiveBuzz: e.target.checked })}
                />
              </div>
              <div className="it">
                <label htmlFor="dnd">No molestar</label>
                <input
                  id="dnd"
                  type="checkbox"
                  checked={quietOn}
                  onChange={(e) =>
                    set(
                      e.target.checked
                        ? { dndStart: "23:00", dndEnd: "07:00" }
                        : { dndStart: "00:00", dndEnd: "00:00" },
                    )
                  }
                />
              </div>
              {quietOn && (
                <div className="it">
                  <span>De</span>
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <HourSelect
                      id="dnd-start"
                      label="Inicio de No molestar"
                      value={v.dndStart}
                      onChange={(dndStart) => dndStart !== v.dndEnd && set({ dndStart })}
                    />
                    a
                    <HourSelect
                      id="dnd-end"
                      label="Fin de No molestar"
                      value={v.dndEnd}
                      onChange={(dndEnd) => dndEnd !== v.dndStart && set({ dndEnd })}
                    />
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {!closed && (
          <>
            <div className="sec">Qué ve {partner}</div>
            <div className="box">
              <div className="it">
                <label htmlFor="sh-animo">Mi ánimo del día</label>
                <input
                  id="sh-animo"
                  type="checkbox"
                  checked={v.shareMood}
                  onChange={(e) => set({ shareMood: e.target.checked })}
                />
              </div>
              <div className="it">
                <label htmlFor="sh-cuid">Modo cuidados</label>
                <input
                  id="sh-cuid"
                  type="checkbox"
                  checked={v.shareCareMode}
                  onChange={(e) => set({ shareCareMode: e.target.checked })}
                />
              </div>
              <SoloSiCiclo sex={sexo}>
                <Link className="it" href="/ciclo">
                  <span>Registro de ciclo</span>
                  <span className="v">{cycleOn ? "Activado ›" : "Desactivado ›"}</span>
                </Link>
              </SoloSiCiclo>
            </div>
          </>
        )}
        <div
          role="status"
          style={{
            minHeight: "16px",
            fontSize: "12px",
            color: "#7A5A55",
            textAlign: "center",
          }}
        >
          {status}
        </div>

        <div className="sec">Sobre ti</div>
        <div className="box" style={{ padding: "12px 14px", gap: "8px" }}>
          <span id="sexo-ajustes" style={{ fontSize: "15px" }}>
            Eres
          </span>
          <div
            role="radiogroup"
            aria-labelledby="sexo-ajustes"
            style={{ display: "flex", gap: "6px" }}
          >
            {SEXO_OPTIONS.map(([k, label]) => {
              const on = sexo === k;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => !on && chooseSex(k)}
                  style={{
                    flex: "1 1 0",
                    minHeight: "44px",
                    borderRadius: "12px",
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
          <span style={{ fontSize: "12px", color: "#7A5A55" }}>
            Solo lo usamos para mostrarte el registro de ciclo. {partner} no lo ve.
          </span>
        </div>

        <div className="sec">Cuenta</div>
        <div className="box">
          {!closed && (
            <>
              <Link className="it" href="/tienda">
                <span>Membresía de pareja</span>
                <span className="v">{plan} ›</span>
              </Link>
              {waiting ? (
                <Link className="it" href="/esperando">
                  <span>Invitar a tu pareja</span>
                  <span className="v">›</span>
                </Link>
              ) : (
                <Link className="it" href="/cerrar">
                  <span>Cerrar el espacio con {partner}</span>
                  <span className="v">›</span>
                </Link>
              )}
            </>
          )}
          <form action={signOutAction} style={{ display: "contents" }}>
            <button
              type="submit"
              className="it"
              style={{
                background: "none",
                border: "none",
                width: "100%",
                font: "inherit",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span>Cerrar sesión</span>
              <span className="v">›</span>
            </button>
          </form>
          {closed && (
            <SoloSiCiclo sex={sexo}>
              <Link className="it" href="/ciclo">
                <span>Registro de ciclo</span>
                <span className="v">{cycleOn ? "Activado ›" : "Desactivado ›"}</span>
              </Link>
            </SoloSiCiclo>
          )}
          <a className="it" href="/api/mis-datos" download>
            <span>Descargar mis datos</span>
            <span className="v">›</span>
          </a>
          <Link className="it" href="/borrar-cuenta">
            <span style={{ color: "#A33A2E", fontWeight: 800 }}>Borrar mi cuenta</span>
            <span className="v">›</span>
          </Link>
        </div>
        <p
          style={{
            margin: "4px 0 0",
            fontSize: "12px",
            lineHeight: 1.45,
            color: "#7A5A55",
          }}
        >
          {closed
            ? "Nunca compartimos tu ubicación."
            : `Nunca compartimos tu ubicación. ${partner} no puede ver qué cambias aquí, solo el resultado.`}
        </p>
        <nav
          aria-label="Documentos legales"
          style={{
            display: "flex",
            gap: "16px",
            fontSize: "13px",
            fontWeight: 800,
          }}
        >
          <Link href="/terminos">Términos</Link>
          <Link href="/privacidad">Privacidad</Link>
        </nav>
      </div>
    </>
  );
}
