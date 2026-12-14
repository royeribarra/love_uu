"use client";
import { useState, useTransition } from "react";
import { petCareAction } from "@/app/(app)/acciones";
import { timeLima } from "@/lib/dates";
import type { CareEntry, CareKind, CareView } from "@/lib/petcare";
import { NombreMascota } from "./NombreMascota";
import { RachaInfo, type RachaHoy } from "./RachaInfo";

/**
 * La mascota en su casita, con sus 13 poses (public/mascotas/<perro|gato>/<pose>.webp) y cuidados diarios: comida (2 al día), jugar (1 al día) y baño
 * (1 por semana). Se guardan por pareja en la base: los dos ven lo que hizo el otro.
 */

type Pose =
  | "contento"
  | "con-hambre"
  | "comiendo"
  | "llenito"
  | "jugando"
  | "banandose"
  | "quiero-banarme"
  | "tengo-sueno"
  | "durmiendo";

const styles = `
.room{position:relative;height:184px;background:linear-gradient(#F7E3D7 0 66%,#E6C9B2 66% 100%);overflow:hidden}
.room::before{content:"";position:absolute;inset:0 0 34% 0;background-image:radial-gradient(#F2D3C4 1.5px,transparent 1.6px);background-size:16px 16px}
.room .win{position:absolute;left:18px;top:16px;width:64px;height:52px;border-radius:8px;background:linear-gradient(#BFE0F2,#E5F3FA);border:4px solid #FFFFFF;box-shadow:0 0 0 1px #E3D3CC}
.room .win::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:3px;background:#FFFFFF}
.room .bed{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);width:156px;height:34px;border-radius:50%;background:#F2C4CF;box-shadow:inset 0 -8px 0 #E3A9B8}
.room .pt{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);width:156px;height:156px;object-fit:contain;object-position:center bottom;animation:pt-breathe 2.6s ease-in-out infinite;transform-origin:center bottom}
@keyframes pt-breathe{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.04,0.97)}}
@media (prefers-reduced-motion: reduce){.room .pt,.room .say{animation:none}}
.room .say{position:absolute;right:14px;top:14px;max-width:150px;background:#FFFFFF;border:1px solid #E3D3CC;border-radius:16px 16px 4px 16px;padding:8px 10px;font-size:12px;font-weight:800;line-height:1.3;color:#3B2220;box-shadow:0 4px 12px rgba(59,34,32,.12);animation:pt-pop .3s ease-out}
.room .say::after{content:"";position:absolute;right:18px;bottom:-7px;border:7px solid transparent;border-top-color:#FFFFFF;border-bottom:0}
@keyframes pt-pop{from{transform:scale(.85);opacity:0}}
.care{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:64px;border-radius:16px;border:2px solid #E3D3CC;background:#FFFFFF;font-family:inherit;font-weight:800;font-size:13px;color:#3B2220;cursor:pointer}
.care.on{border-color:#A03A69;background:#F7D5DC}
.care span{font-size:20px;line-height:1.1}
.care small{font-size:10px;font-weight:700;color:#7A5A55}
`;

// Mismo texto en el servidor y en el navegador (Intl cambia los espacios entre motores).
const hour = (iso: string) => timeLima(iso);

/** Lo último que hizo cualquiera de los dos hoy («Ana le dio de comer a las 9:10»). */
function lastToday(view: CareView, today: string): (CareEntry & { kind: CareKind }) | null {
  const all: (CareEntry & { kind: CareKind })[] = [
    ...view.feeds.map((e) => ({ ...e, kind: "feed" as const })),
    ...(view.play ? [{ ...view.play, kind: "play" as const }] : []),
    ...(view.bath ? [{ ...view.bath, kind: "bath" as const }] : []),
  ];
  return (
    all
      .filter((e) => e.day === today)
      .sort((a, b) => a.at.localeCompare(b.at))
      .pop() ?? null
  );
}

export function PetRoom({
  species,
  name,
  streak,
  racha,
  today,
  hourNow,
  rename,
  care,
  meId,
}: {
  species: "dog" | "cat";
  name: string;
  streak: number;
  /** Cómo van hoy con la pregunta del día (para explicar la racha). */
  racha?: RachaHoy;
  today: string;
  /** Hora de Lima (0 a 23), calculada en el servidor: de noche la mascota duerme. */
  hourNow: number;
  /** Para sugerir otro nombre a la pareja (solo cuando ya están los dos). */
  rename?: { partner: string; mine?: string; theirs?: string };
  /** Cuidados guardados en la base (de los dos). */
  care: CareView;
  meId: string;
}) {
  const [view, setView] = useState<CareView>(care);
  const [last, setLast] = useState<"feed" | "play" | "bath" | "full" | null>(null);
  const [pending, startTransition] = useTransition();
  // El juguete coincide con la ilustración: pelota para el perro, ovillo para el gato.
  const toy = species === "cat" ? "🧶" : "⚽";
  const fed = view.feeds.length;
  const played = !!view.play;
  const bathDone = !!view.bath && daysSince(view.bath.day, today) < 7;
  const night = hourNow >= 23 || hourNow < 6;
  const sleepy = hourNow >= 21 && !night;

  // Qué pose y qué dice, según lo último que hicieron y cómo está hoy.
  const [pose, msg]: [Pose, string] =
    last === "bath"
      ? ["banandose", "¡Quedé limpiecito! ✨"]
      : last === "play"
        ? ["jugando", `¡Otra vez, otra vez! ${toy}`]
        : last === "feed"
          ? [
              "comiendo",
              fed >= 2 ? "¡Ñam! Ya comí mis 2 veces 💕" : "¡Ñam ñam! Me falta 1 comida 🍖",
            ]
          : last === "full"
            ? ["llenito", "¡Ya comí mis 2 veces! 💕"]
            : night
              ? ["durmiendo", "Zzz… estoy durmiendo 💤"]
              : sleepy
                ? ["tengo-sueno", "Ya me está dando sueño… 😴"]
                : fed === 0
                  ? ["con-hambre", "¡Tengo hambre! 🍖"]
                  : !bathDone
                    ? ["quiero-banarme", "¡Me toca baño esta semana! 🫧"]
                    : fed >= 2
                      ? ["llenito", "¡Estoy llenito! 💕"]
                      : ["contento", "¡Hola! Me falta 1 comida 🍖"];
  // Con la tina o su cojín, la mascota trae su propia base: se oculta la camita del cuarto.
  const ownBase = pose === "banandose" || pose === "durmiendo";
  const folder = species === "cat" ? "gato" : "perro";

  // Felicidad: 1 corazón de base y 1 más por cada cuidado de hoy (máximo 5).
  const happy = Math.min(5, 1 + fed + (played ? 1 : 0) + (bathDone ? 1 : 0));
  const lastDone = lastToday(view, today);

  function act(kind: CareKind) {
    if (pending) return;
    if (kind === "feed" && fed >= 2) return setLast("full");
    if ((kind === "play" && played) || (kind === "bath" && bathDone)) return setLast(kind);
    // La mascota reacciona al instante y lo guardado llega del servidor (incluye lo de la pareja).
    setView((v) => optimistic(v, kind, meId, today));
    setLast(kind);
    startTransition(async () => {
      const res = await petCareAction(kind);
      if (res) setView(res.view);
      else setView(care); // sin sesión o sin mascota: se deshace
      if (res && !res.ok && kind === "feed") setLast("full");
    });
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
              display: "flex",
              alignItems: "center",
            }}
          >
            {name}
            {rename && <NombreMascota name={name} {...rename} />}
          </div>
          <div style={{ fontSize: "12px", color: "#7A5A55" }}>
            <RachaInfo streak={streak} hoy={racha} />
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
        {!ownBase && <div className="bed" />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pt" src={`/mascotas/${folder}/${pose}.webp`} alt="" />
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
        <button
          type="button"
          className={`care${fed >= 2 ? " on" : ""}`}
          onClick={() => act("feed")}
        >
          <span aria-hidden="true">🍖</span>Comida<small>{fed} de 2 hoy</small>
        </button>
        <button type="button" className={`care${played ? " on" : ""}`} onClick={() => act("play")}>
          <span aria-hidden="true">{toy}</span>Jugar
          <small>{played ? "hecho hoy" : "1 vez al día"}</small>
        </button>
        <button
          type="button"
          className={`care${bathDone ? " on" : ""}`}
          onClick={() => act("bath")}
        >
          <span aria-hidden="true">🫧</span>Baño
          <small>{bathDone ? "hecho esta semana" : "toca esta semana"}</small>
        </button>
      </div>
      {lastDone && (
        <div style={{ padding: "0 14px 12px", fontSize: "12px", color: "#7A5A55" }}>
          {careLine(lastDone, lastDone.userId === meId, name)} a las {hour(lastDone.at)}
        </div>
      )}
    </div>
  );
}

function careLine(e: CareEntry & { kind: CareKind }, mine: boolean, pet: string): string {
  if (mine) {
    return e.kind === "feed"
      ? `Le diste de comer a ${pet}`
      : e.kind === "play"
        ? `Jugaste con ${pet}`
        : `Bañaste a ${pet}`;
  }
  return e.kind === "feed"
    ? `${e.name} le dio de comer a ${pet}`
    : e.kind === "play"
      ? `${e.name} jugó con ${pet}`
      : `${e.name} bañó a ${pet}`;
}

/** Lo que se ve mientras el servidor confirma. */
function optimistic(v: CareView, kind: CareKind, meId: string, today: string): CareView {
  const e: CareEntry = { userId: meId, name: "Tú", at: new Date().toISOString(), day: today };
  if (kind === "feed") return { ...v, feeds: [...v.feeds, e] };
  if (kind === "play") return { ...v, play: e };
  return { ...v, bath: e };
}

function daysSince(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
}
