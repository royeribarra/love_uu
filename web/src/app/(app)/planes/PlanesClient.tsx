"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { markPlanDoneAction, schedulePlanAction, spinPlansAction } from "@/app/(app)/acciones";
import {
  Sheet,
  sheetCard,
  sheetInput,
  sheetPrimary,
  sheetSecondary,
  sheetTitle,
} from "@/components/Sheet";
import { longDateEs, shortDateEs } from "@/lib/dates";
import type { PlansView } from "@/lib/plans";
import type { PlanState } from "@/lib/couple-plans";

/**
 * «Nuestros planes 💞»: los planes en los que coincidieron (para agendar), su álbum de planes
 * cumplidos y la ruleta para sortear uno (3 intentos al día).
 * Lo agendado, lo cumplido y la ruleta se guardan por pareja en la base (couple_plans y
 * plan_spins): los dos ven lo mismo y los 3 intentos de la ruleta son de la pareja.
 * Pendiente: mostrar lo agendado en Nuestras fechas y los recordatorios (1 día y 2 horas antes).
 */
const MAX_SPINS = 3;
type Agenda = Record<string, { date: string; time: string }>;
type Ruleta = { n: number; pick: number | null };

const COLORS = ["#F7D5DC", "#A03A69", "#E8697D", "#F2B5C1"];

const styles = `
@keyframes ruletaA{from{transform:rotate(0)}to{transform:rotate(var(--end))}}
@keyframes ruletaB{from{transform:rotate(0)}to{transform:rotate(var(--end))}}
@media (prefers-reduced-motion: reduce){.ruleta{animation:none!important}}
.pl-card{background:#FFFFFF;border-radius:18px;padding:12px 14px}
.pl-h2{font-family:var(--font-fredoka),sans-serif;font-weight:600;font-size:20px;margin:10px 0 0}
.pl-tiny{font-size:12px;color:#7A5A55;line-height:1.4}
.pl-btn{display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:999px;font-family:var(--font-nunito),sans-serif;font-weight:800;font-size:15px;text-decoration:none;cursor:pointer}
`;

type Props = {
  view: PlansView;
  partner: string;
  planState: PlanState;
  today: string;
  suggested: string;
};

export default function PlanesClient({ view, partner, planState, today, suggested }: Props) {
  const router = useRouter();
  const plans = view.matches;
  // En pantalla se trabaja con el texto del plan; en el servidor, con su id.
  const idOf = new Map(view.matchCards.map((c) => [c.text, c.id]));
  const textOf = new Map(view.matchCards.map((c) => [c.id, c.text]));
  const [agenda, setAgenda] = useState<Agenda>(() =>
    Object.fromEntries(
      Object.entries(planState.agenda)
        .filter(([id]) => textOf.has(id))
        .map(([id, a]) => [textOf.get(id)!, a]),
    ),
  );
  const [hechos, setHechos] = useState<string[]>(() =>
    planState.done.filter((id) => textOf.has(id)).map((id) => textOf.get(id)!),
  );
  const pickIndex = (id: string | null) => {
    const k = id ? plans.indexOf(textOf.get(id) ?? "") : -1;
    return k >= 0 ? k : null;
  };
  const [ruleta, setRuleta] = useState<Ruleta>(() => ({
    n: planState.spins.n,
    pick: pickIndex(planState.spins.pick),
  }));
  const [, startTransition] = useTransition();

  const [agendar, setAgendar] = useState<string | null>(null);
  const [date, setDate] = useState(suggested);
  const [time, setTime] = useState("19:00");
  const [status, setStatus] = useState<string | null>(null);
  const [fotoOpen, setFotoOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);

  const answered = Object.keys(view.mine).length;
  const total = view.cards.length;
  const weekLine =
    (answered < total ? `Te faltan ${total - answered} de ${total}` : "Ya respondiste") +
    (view.partnerDone ? ` · ${partner} ya respondió` : ` · esperando a ${partner}`);

  function openAgendar(plan: string) {
    setAgendar(plan);
    setDate(agenda[plan]?.date ?? suggested);
    setTime(agenda[plan]?.time ?? "19:00");
  }

  function saveAgenda() {
    const id = agendar ? idOf.get(agendar) : undefined;
    if (!agendar || !id || !date) return;
    const plan = agendar;
    setAgendar(null);
    startTransition(async () => {
      const res = await schedulePlanAction(id, date, time);
      if (res?.ok) {
        setAgenda((a) => ({ ...a, [plan]: { date, time } }));
        setStatus(`Agendado: «${plan}» el ${longDateEs(date).toLowerCase()} a las ${time}.`);
      } else {
        setStatus("No se pudo agendar: elige una fecha desde hoy y dentro del próximo año.");
      }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const left = MAX_SPINS - ruleta.n;
  const pick = ruleta.pick !== null && ruleta.pick < plans.length ? plans[ruleta.pick] : null;
  const slice = plans.length ? 360 / plans.length : 360;
  const end = ruleta.pick === null ? 0 : 1440 - (ruleta.pick + 0.5) * slice;

  function spin() {
    if (left <= 0 || !plans.length || spinning) return;
    // El servidor elige el plan y cuenta el intento (los 3 intentos son de la pareja).
    startTransition(async () => {
      const res = await spinPlansAction();
      if (!res) return;
      const k = pickIndex(res.pick);
      if (res.ok && k !== null) setSpinning(true);
      setRuleta({ n: res.n, pick: k });
    });
  }

  const triesLine =
    left <= 0
      ? "Ya usaron sus 3 intentos de hoy. Mañana pueden girar de nuevo 🌙"
      : ruleta.n === 0
        ? `Tienen ${MAX_SPINS} intentos al día`
        : left === 1
          ? "Les queda 1 intento hoy"
          : `Les quedan ${left} intentos hoy`;

  const wheel = plans.length
    ? `conic-gradient(${plans
        .map((_, k) => `${COLORS[k % COLORS.length]} ${k * slice}deg ${(k + 1) * slice}deg`)
        .join(", ")})`
    : "#E3D3CC";

  const pending = plans.filter((p) => !hechos.includes(p));
  const doneCount = plans.length - pending.length;

  return (
    <>
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "28px 20px 32px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <Link
          href="/inicio"
          style={{
            alignSelf: "flex-start",
            minHeight: "40px",
            display: "flex",
            alignItems: "center",
            fontWeight: 800,
            textDecoration: "none",
          }}
        >
          ‹ Inicio
        </Link>
        <h1
          style={{
            margin: "-4px 0 0",
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 700,
            fontSize: "30px",
            lineHeight: 1.1,
          }}
        >
          Nuestros planes 💞
        </h1>

        <Link
          href="/coincidencias"
          className="pl-card"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            textDecoration: "none",
            color: "#3B2220",
          }}
        >
          <span style={{ fontSize: "22px" }} aria-hidden="true">
            🃏
          </span>
          <span style={{ flex: "1 1 auto" }}>
            <b style={{ display: "block", fontSize: "14px" }}>Planes de esta semana</b>
            <span className="pl-tiny">{weekLine}</span>
          </span>
          <span style={{ fontWeight: 800, color: "#A03A69" }} aria-hidden="true">
            ›
          </span>
        </Link>

        {status && (
          <div role="status" className="pl-card" style={{ fontSize: "14px", fontWeight: 700 }}>
            📅 {status}
          </div>
        )}

        <h2 className="pl-h2">
          {plans.length
            ? `Coincidieron en ${plans.length} ${plans.length === 1 ? "plan" : "planes"} 🎉`
            : "Aún no coinciden en planes"}
        </h2>
        <div className="pl-tiny" style={{ marginTop: "-6px" }}>
          {plans.length
            ? "Los dos dijeron sí. Agéndenlos y les recordamos a los dos."
            : `Cuando ${partner} y tú digan sí al mismo plan, aparece aquí para agendarlo.`}
        </div>
        {plans.map((p) => (
          <div
            key={p}
            className="pl-card"
            style={{ display: "flex", alignItems: "center", gap: "12px" }}
          >
            <b style={{ flex: "1 1 auto", fontSize: "15px" }}>{p}</b>
            {agenda[p] ? (
              <button
                type="button"
                onClick={() => openAgendar(p)}
                aria-label={`${p}: agendado el ${shortDateEs(agenda[p].date)}. Cambiar`}
                style={{
                  flexShrink: 0,
                  border: "none",
                  background: "transparent",
                  fontFamily: "inherit",
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#2E6B3A",
                  cursor: "pointer",
                }}
              >
                📅 {shortDateEs(agenda[p].date)} · {agenda[p].time}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAgendar(p)}
                style={{
                  flexShrink: 0,
                  minHeight: "36px",
                  padding: "0 12px",
                  border: "none",
                  borderRadius: "999px",
                  background: "#F7D5DC",
                  color: "#A03A69",
                  fontFamily: "inherit",
                  fontSize: "12px",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                📅 Agendar
              </button>
            )}
          </div>
        ))}

        <h2 className="pl-h2">Su álbum de planes</h2>
        {plans.length ? (
          <>
            <div style={{ fontSize: "14px" }}>
              <b>
                {doneCount} de {plans.length}
              </b>{" "}
              planes cumplidos
            </div>
            <div
              style={{
                height: "10px",
                borderRadius: "5px",
                background: "#E3D3CC",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${(doneCount / plans.length) * 100}%`,
                  height: "100%",
                  background: "#A03A69",
                }}
              />
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: "10px",
              }}
            >
              {plans.map((p) => {
                const done = hechos.includes(p);
                return (
                  <div
                    key={p}
                    style={{
                      aspectRatio: "1 / 1",
                      borderRadius: "18px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "4px",
                      textAlign: "center",
                      padding: "8px",
                      boxSizing: "border-box",
                      background: done ? "#FFFFFF" : "transparent",
                      border: done ? "none" : "2px dashed #E3D3CC",
                      boxShadow: done ? "0 4px 10px rgba(59,34,32,.08)" : "none",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: 700,
                        lineHeight: 1.25,
                        opacity: done ? 1 : 0.6,
                      }}
                    >
                      {p}
                    </span>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 800,
                        color: done ? "#2E6B3A" : "#7A5A55",
                      }}
                    >
                      {done ? "✓ Lo hicimos" : "Pendiente"}
                    </span>
                  </div>
                );
              })}
            </div>
            {pending.length > 0 && (
              <button
                type="button"
                className="pl-btn"
                onClick={() => setFotoOpen(true)}
                style={{ border: "none", background: "#A03A69", color: "#FFFFFF" }}
              >
                📸 ¡Lo hicimos! Subir foto
              </button>
            )}
            <div className="pl-tiny" style={{ textAlign: "center", marginTop: "-4px" }}>
              La foto se guarda en sus recuerdos y el plan queda marcado.
            </div>
          </>
        ) : (
          <div className="pl-tiny" style={{ marginTop: "-6px" }}>
            Aquí van los planes que ya cumplieron, con su foto.
          </div>
        )}

        <h2 className="pl-h2">¿No saben qué plan? 🎯</h2>
        <div className="pl-tiny" style={{ marginTop: "-6px" }}>
          Giren la ruleta: ¿qué hacemos este finde? Solo entran planes en los que los dos dijeron
          sí.
        </div>
        <div
          style={{
            alignSelf: "center",
            position: "relative",
            width: "210px",
            height: "210px",
            marginTop: "6px",
          }}
        >
          <div
            key={ruleta.n}
            className="ruleta"
            onAnimationEnd={() => setSpinning(false)}
            style={
              {
                width: "210px",
                height: "210px",
                borderRadius: "50%",
                border: "6px solid #FFFFFF",
                boxSizing: "border-box",
                boxShadow: "0 8px 20px -8px rgba(59,34,32,.4)",
                background: wheel,
                "--end": `${end}deg`,
                transform: `rotate(${end}deg)`,
                animation:
                  spinning && ruleta.pick !== null
                    ? `${ruleta.n % 2 ? "ruletaA" : "ruletaB"} 1.8s cubic-bezier(.17,.67,.2,1)`
                    : "none",
              } as React.CSSProperties
            }
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "30px",
            }}
          >
            🎯
          </div>
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "50%",
              top: "-6px",
              transform: "translateX(-50%)",
              width: 0,
              height: 0,
              border: "12px solid transparent",
              borderTop: "18px solid #3B2220",
            }}
          />
        </div>
        {plans.length ? (
          <>
            <div className="pl-tiny" style={{ textAlign: "center", fontWeight: 800 }}>
              {triesLine}
            </div>
            {pick && !spinning ? (
              <>
                <div
                  role="status"
                  className="pl-card"
                  style={{ textAlign: "center", padding: "12px" }}
                >
                  <div className="pl-tiny" style={{ fontWeight: 800 }}>
                    Este finde toca
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-fredoka), sans-serif",
                      fontWeight: 600,
                      fontSize: "21px",
                    }}
                  >
                    {pick}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    className="pl-btn"
                    onClick={() => openAgendar(pick)}
                    style={{
                      flex: "1 1 0",
                      border: "none",
                      background: "#A03A69",
                      color: "#FFFFFF",
                    }}
                  >
                    📅 Agendar
                  </button>
                  <button
                    type="button"
                    className="pl-btn"
                    onClick={spin}
                    disabled={left <= 0}
                    style={{
                      flex: "1 1 0",
                      border: `1px solid ${left <= 0 ? "#E3D3CC" : "#A03A69"}`,
                      background: left <= 0 ? "#EDE6E2" : "#FFFFFF",
                      color: left <= 0 ? "#9A8A86" : "#A03A69",
                      cursor: left <= 0 ? "not-allowed" : "pointer",
                    }}
                  >
                    {left <= 0 ? "Mañana de nuevo" : "Intentar otra vez"}
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                className="pl-btn"
                onClick={spin}
                disabled={spinning || left <= 0}
                style={{ border: "none", background: "#A03A69", color: "#FFFFFF" }}
              >
                {spinning ? "Girando…" : "Girar la ruleta"}
              </button>
            )}
          </>
        ) : (
          <div className="pl-tiny" style={{ textAlign: "center", fontWeight: 800 }}>
            La ruleta se activa cuando coincidan en al menos un plan.
          </div>
        )}
      </div>

      <Sheet open={agendar !== null} onClose={() => setAgendar(null)} label="Agendar plan">
        <h2 style={sheetTitle}>Agendar «{agendar}»</h2>
        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="date"
            value={date}
            min={today}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Fecha del plan"
            style={sheetInput}
          />
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            aria-label="Hora"
            style={{ ...sheetInput, flex: "0 0 128px" }}
          />
        </div>
        <div style={{ ...sheetCard, fontSize: "13px", lineHeight: 1.45 }}>
          <div>
            🔔 Les recordamos a los dos <b>1 día antes</b> y <b>2 horas antes</b>. Aparece en
            Nuestras fechas.
          </div>
        </div>
        <button type="button" onClick={saveAgenda} disabled={!date} style={sheetPrimary}>
          Agendar plan
        </button>
      </Sheet>

      <Sheet open={fotoOpen} onClose={() => setFotoOpen(false)} label="¿Qué plan cumplieron?">
        <h2 style={sheetTitle}>¿Qué plan cumplieron? 📸</h2>
        {pending.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              const id = idOf.get(p);
              setFotoOpen(false);
              if (!id) return;
              setHechos((h) => [...h, p]);
              startTransition(async () => {
                await markPlanDoneAction(id);
                router.push("/nuevo-recuerdo");
              });
            }}
            style={sheetSecondary}
          >
            {p}
          </button>
        ))}
      </Sheet>
    </>
  );
}
