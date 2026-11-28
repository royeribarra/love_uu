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
function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const total = m - 1 + months;
  const year = y + Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const out = new Date(Date.UTC(year, month, Math.min(d, last)));
  return out.toISOString().slice(0, 10);
}

/** Contador de pareja y próximo mesiversario. */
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

/** Hora de Lima como "9:14 p. m." */
export function timeLima(date: Date): string {
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
