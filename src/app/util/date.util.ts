export interface DateParts {
  year: string;
  month: string;
  day: string;
  hour: string;
  min: string;
  sec: string;
}

/** Complete une valeur numerique sur 2 digits ("7" -> "07"). */
export function pad2(value: string | number): string {
  const s = value == null ? "" : "" + value;
  if (!s) return "";
  return s.length < 2 ? '0' + s : s;
}

/** Composants d'une date (annee, mois, jour, heure, minute, seconde) sur 2 digits. */
export function getDateParts(date: Date): DateParts {
  return {
    year: '' + date.getFullYear(),
    month: pad2(date.getMonth() + 1),
    day: pad2(date.getDate()),
    hour: pad2(date.getHours()),
    min: pad2(date.getMinutes()),
    sec: pad2(date.getSeconds()),
  };
}

/** Formate une date selon un pattern contenant yyyy, MM, dd, HH, mm, ss. */
export function formatDateByPattern(date: Date, pattern: string): string {
  const p = getDateParts(date);
  return pattern
    .replace("yyyy", p.year)
    .replace("MM", p.month)
    .replace("dd", p.day)
    .replace("HH", p.hour)
    .replace("mm", p.min)
    .replace("ss", p.sec);
}

/** Date au format datetime-local (yyyy-MM-ddTHH:mm). */
export function formatDateTimeLocal(date: Date): string {
  return formatDateByPattern(date, "yyyy-MM-ddTHH:mm");
}

/** Dimanche de Paques (algorithme de Meeus/Jones/Butcher). */
export function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-indexed
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}
