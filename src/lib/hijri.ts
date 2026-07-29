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

// Original Arabic month names — used when the UI language is Arabic.
export const HIJRI_MONTHS_AR = [
  "محرم",
  "صفر",
  "ربيع الأول",
  "ربيع الآخر",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذو القعدة",
  "ذو الحجة",
];

export function hijriMonthName(month: number, lang: "en" | "fr" | "ar" = "en"): string {
  return lang === "ar" ? HIJRI_MONTHS_AR[month - 1] : HIJRI_MONTHS[month - 1];
}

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

export function hijriToGregorian(year: number, month: number, day: number): Date {
  const g = toGregorian(year, month, day);
  return new Date(g.gy, g.gm - 1, g.gd);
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

// Returns an i18n key (special.*) so the label renders in the UI language.
export function specialDayKey(d: Date): string | null {
  const h = gregorianToHijri(d);
  if (h.month === 9) return "special.ramadan";
  if (h.month === 12 && h.day === 9) return "special.arafah";
  if (h.month === 12 && h.day === 10) return "special.eid_adha";
  if (h.month === 10 && h.day === 1) return "special.eid_fitr";
  if (h.month === 1 && h.day === 10) return "special.ashura";
  if (h.month === 1 && h.day === 1) return "special.new_year";
  if (isWhiteDay(d)) return "special.white_day";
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
