/**
 * Fechas para el calendario "Nuestras fechas": feriados y fechas especiales del Perú,
 * y las fechas de la pareja (mesiversarios, aniversarios y cumpleaños).
 * Solo cálculos con fechas "YYYY-MM-DD"; no lee ni guarda nada.
 */

import { mesarioEs } from "@/lib/dates";

/** ours: de la pareja · together: para celebrar juntos · holiday: feriado (en gris, sin emoji). */
export type FechaKind = "ours" | "together" | "holiday";
export type Fecha = { date: string; title: string; emoji: string; kind: FechaKind };

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

/** Domingo de Pascua (algoritmo anónimo gregoriano). */
function easter(y: number): { m: number; d: number } {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { m: month, d: day };
}

/** El n-ésimo domingo de un mes (n = 1, 2, 3…). */
function nthSunday(y: number, m: number, n: number): number {
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // 0 = domingo
  return 1 + ((7 - first) % 7) + (n - 1) * 7;
}

/** Feriados nacionales del Perú y fechas para celebrar en pareja. */
const TOGETHER = new Set(["Año Nuevo", "San Valentín", "Nochebuena", "Navidad", "Fin de año"]);

export function specialDates(y: number): Fecha[] {
  const e = easter(y);
  const eas = new Date(Date.UTC(y, e.m - 1, e.d));
  const shift = (days: number) => {
    const t = new Date(eas.getTime() + days * 86400000);
    return ymd(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
  };
  const s = (m: number, d: number, title: string, emoji: string): Fecha =>
    TOGETHER.has(title)
      ? { date: ymd(y, m, d), title, emoji, kind: "together" }
      : { date: ymd(y, m, d), title, emoji: "", kind: "holiday" };
  return [
    s(1, 1, "Año Nuevo", "🎆"),
    s(2, 14, "San Valentín", "💘"),
    { date: shift(-3), title: "Jueves Santo", emoji: "", kind: "holiday" },
    { date: shift(-2), title: "Viernes Santo", emoji: "", kind: "holiday" },
    s(5, 1, "Día del Trabajo", "🛠️"),
    s(5, nthSunday(y, 5, 2), "Día de la Madre", "💐"),
    s(6, nthSunday(y, 6, 3), "Día del Padre", "👔"),
    s(6, 7, "Batalla de Arica", "🎖️"),
    s(6, 29, "San Pedro y San Pablo", "⛪"),
    s(7, 23, "Día de la Fuerza Aérea", "✈️"),
    s(7, 28, "Fiestas Patrias", "🇵🇪"),
    s(7, 29, "Fiestas Patrias", "🇵🇪"),
    s(8, 6, "Batalla de Junín", "🎖️"),
    s(8, 30, "Santa Rosa de Lima", "🌹"),
    s(10, 8, "Combate de Angamos", "⚓"),
    s(10, 31, "Día de la Canción Criolla", "🎶"),
    s(11, 1, "Todos los Santos", "🕯️"),
    s(12, 8, "Inmaculada Concepción", "⭐"),
    s(12, 9, "Batalla de Ayacucho", "🎖️"),
    s(12, 24, "Nochebuena", "🎄"),
    s(12, 25, "Navidad", "🎄"),
    s(12, 31, "Fin de año", "🎆"),
  ];
}

function lastDay(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Mesiversarios, aniversarios y cumpleaños dentro de un año. */
export function coupleDates(
  y: number,
  input: { startedOn: string | null; birthdays: { name: string; date: string | null }[] },
): Fecha[] {
  const out: Fecha[] = [];
  if (input.startedOn) {
    const [sy, sm, sd] = input.startedOn.split("-").map(Number);
    for (let m = 1; m <= 12; m++) {
      const months = (y - sy) * 12 + (m - sm);
      if (months <= 0) continue;
      if (months > 12 && months % 12 !== 0) continue; // después del año, solo aniversarios
      const d = Math.min(sd, lastDay(y, m));
      const years = months / 12;
      out.push(
        Number.isInteger(years)
          ? {
              date: ymd(y, m, d),
              title: years === 1 ? "¡Primer aniversario!" : `¡${years} años juntos!`,
              emoji: "🥂",
              kind: "ours",
            }
          : {
              date: ymd(y, m, d),
              title: mesarioEs(months),
              emoji: "💞",
              kind: "ours",
            },
      );
    }
  }
  for (const b of input.birthdays) {
    if (!b.date) continue;
    const [, bm, bd] = b.date.split("-").map(Number);
    out.push({
      date: ymd(y, bm, Math.min(bd, lastDay(y, bm))),
      title: `Cumpleaños de ${b.name}`,
      emoji: "🎂",
      kind: "ours",
    });
  }
  return out;
}

const RANK: Record<FechaKind, number> = { ours: 0, together: 1, holiday: 2 };

/** Todas las fechas de un año, las de la pareja primero si coinciden con un feriado. */
export function datesOfYear(
  y: number,
  input: { startedOn: string | null; birthdays: { name: string; date: string | null }[] },
): Fecha[] {
  return [...coupleDates(y, input), ...specialDates(y)].sort(
    (a, b) => a.date.localeCompare(b.date) || RANK[a.kind] - RANK[b.kind],
  );
}

export const MONTHS_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

/** Cuadrícula de un mes que empieza en lunes: `null` para los huecos. */
export function monthGrid(y: number, m: number): (number | null)[] {
  const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // lunes = 0
  const cells: (number | null)[] = Array(first).fill(null);
  for (let d = 1; d <= lastDay(y, m); d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return cells;
}
