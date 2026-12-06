"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { addJournalAction } from "@/app/(app)/modo-yo/acciones";
import type { ExerciseSlug } from "@/lib/exercises";

export default function Exercise({ slug }: { slug: ExerciseSlug }) {
  if (slug === "respira") return <Breathing />;
  if (slug === "carta") return <Letter />;
  return <Plans />;
}

/* ───────────── Respira 4·7·8 ───────────── */

const STEPS = [
  { label: "Inhala", secs: 4, scale: 1 },
  { label: "Sostén", secs: 7, scale: 1 },
  { label: "Exhala", secs: 8, scale: 0.55 },
] as const;
const CYCLES = 4;

function Breathing() {
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [step, setStep] = useState(0);
  const [left, setLeft] = useState<number>(STEPS[0].secs);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => () => clearInterval(timer.current), []);

  function start() {
    clearInterval(timer.current);
    setDone(false);
    setCycle(0);
    setStep(0);
    setLeft(STEPS[0].secs);
    setRunning(true);
    let c = 0;
    let s = 0;
    let remaining: number = STEPS[0].secs;
    timer.current = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) return setLeft(remaining);
      s += 1;
      if (s >= STEPS.length) {
        s = 0;
        c += 1;
        if (c >= CYCLES) {
          clearInterval(timer.current);
          setRunning(false);
          setDone(true);
          return;
        }
        setCycle(c);
      }
      remaining = STEPS[s].secs;
      setStep(s);
      setLeft(remaining);
    }, 1000);
  }

  function stop() {
    clearInterval(timer.current);
    setRunning(false);
  }

  const cur = STEPS[step];
  return (
    <div
      className="card"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "18px",
        padding: "28px 16px",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          width: "180px",
          height: "180px",
          borderRadius: "50%",
          background: "#DCE6E8",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${running ? cur.scale : 0.55})`,
          transition: `transform ${running ? cur.secs : 0.6}s ease-in-out`,
        }}
      >
        <div
          style={{
            width: "60%",
            height: "60%",
            borderRadius: "50%",
            background: "#4F8590",
            opacity: 0.55,
          }}
        />
      </div>
      <div role="status" aria-live="polite" style={{ textAlign: "center", minHeight: "64px" }}>
        {done ? (
          <>
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontSize: "24px",
                fontWeight: 700,
              }}
            >
              Listo
            </div>
            <div className="tiny">Hiciste {CYCLES} respiraciones. ¿Cómo te sientes?</div>
          </>
        ) : running ? (
          <>
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontSize: "28px",
                fontWeight: 700,
              }}
            >
              {cur.label} · {left}
            </div>
            <div className="tiny">
              Respiración {cycle + 1} de {CYCLES}
            </div>
          </>
        ) : (
          <div className="tiny">Ponte en una posición cómoda y toca Empezar.</div>
        )}
      </div>
      {running ? (
        <button type="button" className="pill soft" onClick={stop}>
          Parar
        </button>
      ) : (
        <button type="button" className="pill main" onClick={start}>
          {done ? "Repetir" : "Empezar"}
        </button>
      )}
      {done && (
        <Link href="/modo-yo" className="tiny" style={{ fontWeight: 800 }}>
          Volver a Hoy
        </Link>
      )}
    </div>
  );
}

/* ───────────── Carta que no vas a enviar ───────────── */

function Letter() {
  const [text, setText] = useState("");
  const [state, setState] = useState<"writing" | "saved" | "released" | "error">("writing");
  const [pending, start] = useTransition();

  function save() {
    start(async () => {
      const ok = await addJournalAction({ body: `Carta que no voy a enviar:\n\n${text}` }).catch(
        () => false,
      );
      setState(ok ? "saved" : "error");
      if (ok) setText("");
    });
  }
  function release() {
    setText("");
    setState("released");
  }

  if (state === "saved" || state === "released") {
    return (
      <div
        className="card"
        style={{ display: "flex", flexDirection: "column", gap: "10px" }}
        role="status"
      >
        <div
          style={{
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 700,
            fontSize: "22px",
          }}
        >
          {state === "saved" ? "Guardada en tu diario" : "La soltaste"}
        </div>
        <div style={{ fontSize: "14px", lineHeight: 1.5 }}>
          {state === "saved"
            ? "Solo tú puedes leerla. No se envió a nadie."
            : "No se guardó nada. Escribirla ya fue parte de soltarla."}
        </div>
        <Link href="/modo-yo" className="pill main">
          Volver a Hoy
        </Link>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <label htmlFor="carta" className="tiny" style={{ fontWeight: 800 }}>
        Tu carta
      </label>
      <textarea
        id="carta"
        className="field"
        rows={10}
        maxLength={3900}
        placeholder="Querido/a…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {state === "error" && (
        <div role="alert" style={{ color: "#A33A2E", fontWeight: 700 }}>
          No se pudo guardar. Inténtalo otra vez.
        </div>
      )}
      <button type="button" className="pill main" onClick={save} disabled={pending || !text.trim()}>
        Guardar en mi diario
      </button>
      <button
        type="button"
        className="pill soft"
        onClick={release}
        disabled={pending || !text.trim()}
      >
        Soltarla sin guardar
      </button>
    </div>
  );
}

/* ───────────── Tres planes solo para ti ───────────── */

function Plans() {
  const [plans, setPlans] = useState(["", "", ""]);
  const [state, setState] = useState<"writing" | "saved" | "error">("writing");
  const [pending, start] = useTransition();
  const filled = plans.map((p) => p.trim()).filter(Boolean);

  function save() {
    const body = `Mis tres planes solo para mí:\n${filled.map((p, i) => `${i + 1}. ${p}`).join("\n")}`;
    start(async () => {
      const ok = await addJournalAction({ body }).catch(() => false);
      setState(ok ? "saved" : "error");
    });
  }

  if (state === "saved") {
    return (
      <div
        className="card"
        style={{ display: "flex", flexDirection: "column", gap: "10px" }}
        role="status"
      >
        <div
          style={{
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 700,
            fontSize: "22px",
          }}
        >
          Guardados en tu diario
        </div>
        <div style={{ fontSize: "14px", lineHeight: 1.5 }}>Un paso pequeño a la vez.</div>
        <Link href="/modo-yo" className="pill main">
          Volver a Hoy
        </Link>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {plans.map((p, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <label htmlFor={`plan-${i}`} className="tiny" style={{ fontWeight: 800 }}>
            Plan {i + 1}
          </label>
          <input
            id={`plan-${i}`}
            className="field"
            maxLength={200}
            placeholder={["Salir a caminar", "Llamar a un amigo", "Retomar algo que me gustaba"][i]}
            value={p}
            onChange={(e) => setPlans((l) => l.map((x, j) => (j === i ? e.target.value : x)))}
          />
        </div>
      ))}
      {state === "error" && (
        <div role="alert" style={{ color: "#A33A2E", fontWeight: 700 }}>
          No se pudo guardar. Inténtalo otra vez.
        </div>
      )}
      <button
        type="button"
        className="pill main"
        onClick={save}
        disabled={pending || filled.length === 0}
      >
        Guardar en mi diario
      </button>
    </div>
  );
}
