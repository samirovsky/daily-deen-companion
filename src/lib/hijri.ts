// Hijri calendar helpers
import { toHijri, toGregorian } from "hijri-converter";

export const HIJRI_MONTHS = [
  "Muharram",
  "Safar",
  "Rabi al-Awwal",
  "Rabi al-Thani",
  "Jumada al-Awwal",
  "Jumada al-Thani",
  "Rajab",
  "Shaban",
  "Ramadan",
  "Shawwal",
  "Dhul Qadah",
  "Dhul Hijjah",
];

export interface HijriDate {
  day: number;
  month: number; // 1-12
  monthName: string;
  year: number;
}

export function gregorianToHijri(d: Date): HijriDate {
  const h = toHijri(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return {
    day: h.hd,
    month: h.hm,
    monthName: HIJRI_MONTHS[h.hm - 1],
    year: h.hy,
  };
}

export function isRamadan(d: Date): boolean {
  return gregorianToHijri(d).month === 9;
}

export function isDhulHijjah(d: Date): boolean {
  return gregorianToHijri(d).month === 12;
}

export function daysUntilNextRamadan(from: Date = new Date()): number {
  const h = gregorianToHijri(from);
  let year = h.year;
  if (h.month > 9 || (h.month === 9 && h.day > 1)) year += 1;
  const next = toGregorian(year, 9, 1);
  const nextDate = new Date(next.gy, next.gm - 1, next.gd);
  const diff = Math.ceil((nextDate.getTime() - from.getTime()) / 86_400_000);
  return diff;
}

export function isWhiteDay(d: Date): boolean {
  const day = gregorianToHijri(d).day;
  return day === 13 || day === 14 || day === 15;
}

export function specialDayLabel(d: Date): string | null {
  const h = gregorianToHijri(d);
  if (h.month === 9) return "Ramadan Mubarak";
  if (h.month === 12 && h.day === 9) return "Day of Arafah";
  if (h.month === 12 && h.day === 10) return "Eid al-Adha";
  if (h.month === 10 && h.day === 1) return "Eid al-Fitr";
  if (h.month === 1 && h.day === 10) return "Day of Ashura";
  if (h.month === 1 && h.day === 1) return "Islamic New Year";
  if (isWhiteDay(d)) return "White Day (Ayyam al-Bid)";
  return null;
}

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}
