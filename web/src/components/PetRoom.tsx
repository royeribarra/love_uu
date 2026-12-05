"use client";

import { useState } from "react";
import { useStored } from "@/lib/useStored";
import { PET_CSS } from "@/lib/ui";

/**
 * La mascota en su casita, con cuidados diarios: comida (2 al día), jugar (1 al día) y baño
 * (1 por semana). VISTA PREVIA: se guarda solo en este navegador, así que todavía no se ve
 * lo que hizo la pareja. Pendiente para Royer: guardar los cuidados por pareja, avisar a la
 * otra persona («Ana ya le dio de comer») y, si quieren, sumarlo a la racha o al nivel.
 */
type Day = { feeds: string[]; played: boolean };

const styles = `${PET_CSS}
.room{position:relative;height:184px;background:linear-gradient(#F7E3D7 0 66%,#E6C9B2 66% 100%);overflow:hidden}
.room::before{content:"";position:absolute;inset:0 0 34% 0;background-image:radial-gradient(#F2D3C4 1.5px,transparent 1.6px);background-size:16px 16px}
.room .win{position:absolute;left:18px;top:16px;width:64px;height:52px;border-radius:8px;background:linear-gradient(#BFE0F2,#E5F3FA);border:4px solid #FFFFFF;box-shadow:0 0 0 1px #E3D3CC}
.room .win::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:3px;background:#FFFFFF}
.room .bed{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);width:156px;height:34px;border-radius:50%;background:#F2C4CF;box-shadow:inset 0 -8px 0 #E3A9B8}
.room .pt{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);width:140px;height:117px;mix-blend-mode:multiply;animation:pt-breathe 2.6s ease-in-out infinite}
@keyframes pt-breathe{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.04,0.97)}}
.room .bubbles{position:absolute;left:50%;top:34px;transform:translateX(-50%);font-size:22px;text-align:center;line-height:1.1;animation:pt-float 1.6s ease-in-out infinite}
@keyframes pt-float{50%{transform:translate(-50%,-8px)}}
@media (prefers-reduced-motion: reduce){.room .pt,.room .bubbles,.room .say{animation:none}}
.room .say{position:absolute;right:14px;top:14px;max-width:150px;background:#FFFFFF;border:1px solid #E3D3CC;border-radius:16px 16px 4px 16px;padding:8px 10px;font-size:12px;font-weight:800;line-height:1.3;color:#3B2220;box-shadow:0 4px 12px rgba(59,34,32,.12);animation:pt-pop .3s ease-out}
.room .say::after{content:"";position:absolute;right:18px;bottom:-7px;border:7px solid transparent;border-top-color:#FFFFFF;border-bottom:0}
@keyframes pt-pop{from{transform:scale(.85);opacity:0}}
.care{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:64px;border-radius:16px;border:2px solid #E3D3CC;background:#FFFFFF;font-family:inherit;font-weight:800;font-size:13px;color:#3B2220;cursor:pointer}
.care.on{border-color:#A03A69;background:#F7D5DC}
.care span{font-size:20px;line-height:1.1}
.care small{font-size:10px;font-weight:700;color:#7A5A55}
`;

const hour = () =>
  new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", hour: "numeric", minute: "2-digit" }).format(
    new Date(),
  );

export function PetRoom({
  species,
  name,
  level,
  streak,
  today,
}: {
  species: "dog" | "cat";
  name: string;
  level: number;
  streak: number;
  today: string;
}) {
  const [day, setDay] = useStored<Day>(`loveuu:mascota:${today}`, { feeds: [], played: false });
  const [bathOn, setBathOn] = useStored<string | null>("loveuu:mascota-bano", null);
  const [last, setLast] = useState<"feed" | "play" | "bath" | "full" | null>(null);

  // El juguete coincide con la ilustración: pelota para el perro, ovillo para el gato.
  const toy = species === "cat" ? "🧶" : "⚽";
  const fed = day.feeds.length;
  const bathDone = !!bathOn && daysSince(bathOn, today) < 7;
  const pose =
    last === "bath" ? "p3" : last === "play" ? "p5" : fed >= 2 ? "p3" : fed === 1 ? "p1" : "p2";

  const msg =
    last === "bath"
      ? "¡Quedé limpiecito! ✨"
      : last === "play"
        ? `¡Otra vez, otra vez! ${toy}`
        : last === "full"
          ? "¡Ya comí mis 2 veces! 💕"
          : fed === 0
            ? "¡Tengo hambre! 🍖"
            : fed === 1
              ? "¡Ñam ñam! Me falta 1 comida 🍖"
              : "¡Estoy llenito! 💕";
  // Felicidad: 1 corazón de base y 1 más por cada cuidado de hoy (máximo 5).
  const happy = Math.min(5, 1 + fed + (day.played ? 1 : 0) + (bathDone ? 1 : 0));

  function feed() {
    if (fed >= 2) return setLast("full");
    setDay({ ...day, feeds: [...day.feeds, hour()] });
    setLast("feed");
  }
  function play() {
    setDay({ ...day, played: true });
    setLast("play");
  }
  function bath() {
    setBathOn(today);
    setLast("bath");
  }

  return (
    <div style={{ background: "#FFFFFF", borderRadius: "24px", overflow: "hidden" }}>
      <style>{styles}</style>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          padding: "10px 14px",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 600,
              fontSize: "20px",
              lineHeight: 1.1,
            }}
          >
            {name}
          </div>
          <div style={{ fontSize: "12px", color: "#7A5A55" }}>
            Nivel {level} · <span style={{ color: "#E8697D" }}>♥</span> Racha de {streak}{" "}
            {streak === 1 ? "día" : "días"}
          </div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontSize: "12px", color: "#7A5A55", fontWeight: 800 }}>Felicidad</div>
          <div
            style={{ fontSize: "15px", letterSpacing: "1px", color: "#E8697D" }}
            aria-label={`Felicidad ${happy} de 5`}
          >
            {"♥".repeat(happy) + "♡".repeat(5 - happy)}
          </div>
        </div>
      </div>
      <div className="room" role="img" aria-label={`${name} en su casita`}>
        <div className="win" />
        <div className="bed" />
        <div className={`pet pt ${pose}${species === "cat" ? " cat" : ""}`} />
        {last === "bath" && (
          <div className="bubbles" aria-hidden="true">
            🫧 🫧
            <br />
            🫧
          </div>
        )}
        <div className="say" role="status" key={msg}>
          {msg}
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "6px",
          padding: "10px",
        }}
      >
        <button type="button" className={`care${fed >= 2 ? " on" : ""}`} onClick={feed}>
          <span aria-hidden="true">🍖</span>Comida<small>{fed} de 2 hoy</small>
        </button>
        <button type="button" className={`care${day.played ? " on" : ""}`} onClick={play}>
          <span aria-hidden="true">{toy}</span>Jugar<small>{day.played ? "hecho hoy" : "1 vez al día"}</small>
        </button>
        <button type="button" className={`care${bathDone ? " on" : ""}`} onClick={bath}>
          <span aria-hidden="true">🫧</span>Baño<small>{bathDone ? "hecho esta semana" : "toca esta semana"}</small>
        </button>
      </div>
    </div>
  );
}

function daysSince(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
}
