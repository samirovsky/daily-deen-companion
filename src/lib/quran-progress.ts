// Quran progress math, extracted from the tracker component so it can be
// unit-tested. Every log normalizes to a FRACTION of the whole Quran, so
// historical pages-based logs (out of 604) and juz/ayat/surah logs add up in
// one khatm total without any data migration.
import { QURAN_TOTALS, type QuranUnit } from "./quran-data";
import type { DailyLog } from "./storage";

export function fractionOf(log: DailyLog): number {
  const q = log.quran;
  if (!q) return 0;
  if (q.amount != null && q.unit) return q.amount / QURAN_TOTALS[q.unit];
  return (q.pagesRead || 0) / QURAN_TOTALS.pages;
}

export interface QuranTotals {
  monthUnits: number;
  lifetimeUnits: number;
  khatms: number;
  currentUnits: number;
  pct: number;
}

export function quranTotals(
  logs: DailyLog[],
  unit: QuranUnit,
  monthStart: Date,
): QuranTotals {
  const total = QURAN_TOTALS[unit];
  const monthFrac = logs
    .filter((l) => new Date(l.date) >= monthStart)
    .reduce((s, l) => s + fractionOf(l), 0);
  const lifetimeFrac = logs.reduce((s, l) => s + fractionOf(l), 0);
  const khatms = Math.floor(lifetimeFrac);
  const currentFrac = lifetimeFrac - khatms;
  return {
    monthUnits: Math.round(monthFrac * total),
    lifetimeUnits: Math.round(lifetimeFrac * total),
    khatms,
    currentUnits: Math.round(currentFrac * total),
    pct: Math.min(100, Math.round(currentFrac * 100)),
  };
}

export function dailyTarget(unit: QuranUnit, goalDays: number): number {
  return Math.max(1, Math.ceil(QURAN_TOTALS[unit] / goalDays));
}
