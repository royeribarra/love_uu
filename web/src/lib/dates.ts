const DAY = 86_400_000;
export const TZ = "America/Lima";

/** Fecha de hoy en Lima como "YYYY-MM-DD". */
export function todayLima(now: Date = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: TZ });
}

function utc(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

/** Días completos entre dos fechas "YYYY-MM-DD". */
export function daysBetween(from: string, to: string): number {
  return Math.round((utc(to) - utc(from)) / DAY);
}

/** Suma meses sin desbordar el día (31 ene + 1 mes = 28/29 feb). */
export function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const total = m - 1 + months;
  const year = y + Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const out = new Date(Date.UTC(year, month, Math.min(d, last)));
  return out.toISOString().slice(0, 10);
}

/** Contador de pareja y próximo mesario. */
export function coupleCounter(startedOn: string, today: string) {
  const days = Math.max(0, daysBetween(startedOn, today));
  let months = 0;
  while (addMonths(startedOn, months + 1) <= today) months++;
  const next = addMonths(startedOn, months + 1);
  return { days, nextMonthIndex: months + 1, daysToNext: daysBetween(today, next) };
}

/** Edad en años cumplidos. */
export function ageOn(birthDate: string, today: string): number {
  const [by, bm, bd] = birthDate.split("-").map(Number);
  const [ty, tm, td] = today.split("-").map(Number);
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

/** Horas que faltan (redondeadas hacia arriba) hasta una fecha; 0 si ya pasó. */
export function hoursUntil(date: Date, now: number = Date.now()): number {
  return Math.max(0, Math.ceil((date.getTime() - now) / 3_600_000));
}

/** ¿La hora local de `tz` cae dentro del horario No molestar? Admite rangos que cruzan medianoche. */
export function inQuietHours(now: Date, tz: string, start: string, end: string): boolean {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const minutes = get("hour") * 60 + get("minute");
  const toMin = (hhmm: string) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  };
  const s = toMin(start);
  const e = toMin(end);
  if (s === e) return false;
  return s < e ? minutes >= s && minutes < e : minutes >= s || minutes < e;
}

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/**
 * Hora de Lima como "9:14 p. m.". Se arma a mano (no con el formato regional) para que el
 * servidor y el navegador produzcan exactamente el mismo texto.
 */
export function timeLima(date: Date | string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(date));
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = parts.find((p) => p.type === "minute")?.value ?? "00";
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h < 12 ? "a. m." : "p. m."}`;
}

/** "27 de noviembre" a partir de "YYYY-MM-DD". */
export function dayMonthEs(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d} de ${MONTHS[m - 1]}`;
}

/** Suma días a una fecha "YYYY-MM-DD". */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Lunes de la semana de una fecha "YYYY-MM-DD". */
export function weekStart(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = domingo
  return addDays(date, -((dow + 6) % 7));
}

/** "Jueves 27 de noviembre" */
export function longDateEs(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const s = new Intl.DateTimeFormat("es-PE", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(Date.UTC(y, m - 1, d)));
  return s.charAt(0).toUpperCase() + s.slice(1).replace(",", "");
}

const MONTHS_SHORT = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

/** "15 oct" a partir de "YYYY-MM-DD". */
export function shortDateEs(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS_SHORT[m - 1]}`;
}

/** Mesarios y aniversarios ya cumplidos: todos los aniversarios y, el primer año, los 3 últimos mesarios. */
export function anniversaries(startedOn: string, today: string) {
  const out: { date: string; months: number }[] = [];
  for (let n = 1; ; n++) {
    const date = addMonths(startedOn, n);
    if (date > today) break;
    out.push({ date, months: n });
  }
  const recent = new Set(out.slice(-3).map((a) => a.months));
  return out.filter((a) => a.months % 12 === 0 || (a.months < 12 && recent.has(a.months)));
}

/** "8 meses", "1 año", "1 año y 3 meses" */
export function monthsLabel(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const years = y ? `${y} ${y === 1 ? "año" : "años"}` : "";
  const mons = m ? `${m} ${m === 1 ? "mes" : "meses"}` : "";
  return [years, mons].filter(Boolean).join(" y ");
}

const ORDINALES = [
  "Primer",
  "Segundo",
  "Tercer",
  "Cuarto",
  "Quinto",
  "Sexto",
  "Séptimo",
  "Octavo",
  "Noveno",
  "Décimo",
  "Undécimo",
];

/**
 * Cómo se dice en Perú: el primer año se celebra cada mes ("Quinto mesario") y después solo
 * cada año ("Primer aniversario", "Segundo aniversario"…).
 */
export function mesarioEs(months: number): string {
  if (months % 12 === 0) {
    const years = months / 12;
    return years <= ORDINALES.length
      ? `${ORDINALES[years - 1]} aniversario`
      : `Aniversario de ${years} años`;
  }
  if (months < 12) return `${ORDINALES[months - 1]} mesario`;
  return `Aniversario de ${monthsLabel(months)}`; // no se celebra: solo por si acaso
}

/** Próxima fecha que se celebra: el siguiente mesario el primer año y luego el aniversario. */
export function nextCelebration(startedOn: string, today: string) {
  const { nextMonthIndex } = coupleCounter(startedOn, today);
  const months = nextMonthIndex <= 12 ? nextMonthIndex : Math.ceil(nextMonthIndex / 12) * 12;
  return { months, days: daysBetween(today, addMonths(startedOn, months)) };
}

/** "Quinto mesario" -> "quinto mesario", para usarlo dentro de una frase. */
export const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** "28 de noviembre de 2027" a partir de "YYYY-MM-DD". */
export function fullDateEs(date: string): string {
  return `${dayMonthEs(date)} de ${date.slice(0, 4)}`;
}
