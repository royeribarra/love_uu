"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { saveMoodAction } from "@/app/(app)/acciones";
import { BottomNav } from "@/components/BottomNav";
import { MAX_NOTE, MOODS, MOOD_IDS, type Mood } from "@/lib/mood";
import { PET_CSS, petClass } from "@/lib/ui";
import { SoloSiCiclo } from "@/components/Sexo";
import { Conoceme } from "./Conoceme";
import { PerfilFoto } from "./PerfilFoto";

const styles = `${PET_CSS}
.card{background:#FFFFFF;border-radius:20px;padding:14px 16px}
.tiny{font-size:12px;color:#7A5A55}
.mood{min-height:48px;border-radius:14px;font-family:var(--font-nunito),sans-serif;font-size:13px;font-weight:800;cursor:pointer}
`;

type Props = {
  me: string;
  partner: string;
  species: "dog" | "cat";
  petName: string;
  initial: { mood: Mood | null; note: string; needsCare: boolean };
  shares: { mood: boolean; care: boolean };
  cycle: { available: boolean; on: boolean; suggest: boolean };
};

export default function AnimoClient({
  me,
  partner,
  species,
  petName,
  initial,
  shares,
  cycle,
}: Props) {
  const [mood, setMood] = useState(initial.mood);
  const [care, setCare] = useState(initial.needsCare);
  const [note, setNote] = useState(initial.note);
  const [savedNote, setSavedNote] = useState(initial.note);
  const [status, setStatus] = useState<string | null>(null);
  const [, start] = useTransition();

  function save(patch: Parameters<typeof saveMoodAction>[0], undo: () => void) {
    start(async () => {
      const ok = await saveMoodAction(patch).catch(() => false);
      if (!ok) {
        undo();
        setStatus("No se pudo guardar. Revisa tu conexión.");
      } else setStatus("Guardado");
    });
  }

  function pickMood(m: Mood) {
    const prev = mood;
    const next = prev === m ? null : m;
    setMood(next);
    save({ mood: next }, () => setMood(prev));
  }

  function toggleCare() {
    const prev = care;
    setCare(!prev);
    save({ needsCare: !prev }, () => setCare(prev));
  }

  function saveNote() {
    if (note === savedNote) return;
    const prev = savedNote;
    setSavedNote(note);
    save({ note }, () => setSavedNote(prev));
  }

  return (
    <>
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "28px 20px 12px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <PerfilFoto name={me} />
          <div style={{ minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: 700,
                fontSize: "28px",
                lineHeight: 1.05,
              }}
            >
              ¡Hola, {me}!
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: "15px", fontWeight: 700 }}>¿Cómo estás hoy?</p>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#7A5A55" }}>
              {shares.mood
                ? `Solo tú decides qué ve ${partner}.`
                : `${partner} no ve tu ánimo (lo cambias en Ajustes).`}
            </p>
          </div>
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "6px" }}
          role="group"
          aria-label="Ánimo de hoy"
        >
          {MOOD_IDS.map((id) => {
            const on = id === mood;
            return (
              <button
                key={id}
                type="button"
                className="mood"
                onClick={() => pickMood(id)}
                aria-pressed={on}
                style={
                  on
                    ? { background: "#A03A69", color: "#FFFFFF", border: "2px solid #A03A69" }
                    : { background: "#FFFFFF", color: "#3B2220", border: "2px solid #E3D3CC" }
                }
              >
                {MOODS[id]}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="nota" style={{ fontSize: "13px", fontWeight: 700 }}>
            Nota para mí (privada)
          </label>
          <input
            id="nota"
            type="text"
            placeholder="Hoy me siento…"
            maxLength={MAX_NOTE}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={saveNote}
            onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
            style={{
              height: "48px",
              borderRadius: "14px",
              border: "1px solid #E3D3CC",
              background: "#FFFFFF",
              padding: "0 14px",
              fontFamily: "var(--font-nunito), sans-serif",
              fontSize: "15px",
              color: "#3B2220",
              boxSizing: "border-box",
            }}
          />
          <div className="tiny">Nadie más la ve, tampoco {partner}.</div>
        </div>
        <div
          className="card"
          style={{ background: "#F7D5DC", display: "flex", flexDirection: "column", gap: "10px" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              className={petClass(species, 4)}
              role="img"
              aria-label={`${petName} pidiendo mimos`}
              style={{ width: "76px", height: "64px", borderRadius: "12px", flexShrink: 0 }}
            />
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <label
                htmlFor="cuidados"
                style={{
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: 600,
                  fontSize: "19px",
                  display: "block",
                }}
              >
                Necesito cuidados
              </label>
              <div style={{ fontSize: "13px" }}>Hoy quiero mimos y paciencia.</div>
            </div>
            <input
              id="cuidados"
              type="checkbox"
              checked={care}
              onChange={toggleCare}
              style={{ width: "28px", height: "28px", accentColor: "#A03A69", flexShrink: 0 }}
            />
          </div>
          {care && (
            <div style={{ background: "#FFFFFF", borderRadius: "14px", padding: "10px 12px" }}>
              {shares.care ? (
                <>
                  <div className="tiny">{partner} solo verá</div>
                  <div style={{ fontWeight: 800 }}>«{me} necesita cuidados hoy»</div>
                  <div className="tiny">Y una idea: mandarte algo rico o un zumbido.</div>
                </>
              ) : (
                <div className="tiny">
                  {partner} no lo verá: tienes el modo cuidados oculto en Ajustes.
                </div>
              )}
            </div>
          )}
        </div>
        <div role="status" className="tiny" style={{ minHeight: "16px", textAlign: "center" }}>
          {status}
        </div>
        <Conoceme partner={partner} />
        {cycle.suggest && !care && (
          <div
            role="status"
            className="card"
            style={{
              background: "#FFFFFF",
              border: "2px solid #E8697D",
              display: "flex",
              gap: "10px",
              alignItems: "center",
            }}
          >
            <div style={{ flex: 1, fontSize: "14px", lineHeight: 1.4 }}>
              Hoy podría ser un día delicado. ¿Quieres activar «necesito cuidados»?
            </div>
            <button
              type="button"
              onClick={toggleCare}
              style={{
                minHeight: "44px",
                padding: "0 14px",
                borderRadius: "999px",
                border: "none",
                background: "#A03A69",
                color: "#FFFFFF",
                fontFamily: "inherit",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Activar
            </button>
          </div>
        )}
        <SoloSiCiclo>
        <Link
          href="/ciclo"
          className="card"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            textDecoration: "none",
            color: "#3B2220",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800 }}>
            <span>Registro de ciclo · {cycle.on ? "activado" : "desactivado"}</span>
            <span style={{ color: "#A03A69" }}>{cycle.on ? "Ver ›" : "Activar ›"}</span>
          </div>
          <div className="tiny">
            Opcional. Requiere tu consentimiento. Nunca se comparte el detalle, solo el modo
            cuidados si tú lo activas.
          </div>
        </Link>
        </SoloSiCiclo>
        <Link
          href="/ajustes"
          style={{
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: 800,
            fontSize: "14px",
            color: "#7A5A55",
          }}
        >
          Ajustes y privacidad ›
        </Link>
        <BottomNav active="/animo" style={{ marginTop: "auto" }} />
      </div>
    </>
  );
}
