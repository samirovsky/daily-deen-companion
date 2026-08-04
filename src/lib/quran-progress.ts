// Quran progress math, extracted from the tracker component so it can be
// unit-tested. Every log normalizes to a FRACTION of the whole Quran, so
// historical pages-based logs (out of 604) and juz/ayat/surah logs add up in
// one khatm total without any data migration.
import { QURAN_TOTALS, type QuranUnit } from "./quran-data";
import type { DailyLog } from "./storage";

export function fractionOf(log: DailyLog): number {
  const q = log.quran;
  if (!q) return 0;
  // Ayat read in the reader accumulate on top of manually logged progress —
  // they are tracked separately (delta of furthest-ayah), never overlapping
  // the manual stepper's amount.
  const readerFrac = (q.readerAyat || 0) / QURAN_TOTALS.ayat;
  if (q.amount != null && q.unit) return q.amount / QURAN_TOTALS[q.unit] + readerFrac;
  return (q.pagesRead || 0) / QURAN_TOTALS.pages + readerFrac;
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

// Approximate ayah position within a continuous whole-surah recitation.
//
// There is no verified ayah-timing data for the bundled reciters, so the
// position is estimated by weighting each ayah by its text length: longer
// ayat take proportionally longer to recite. This tracks a reciter closely
// enough to follow along, but it is an ESTIMATE and must never be presented
// as an exact ayah boundary.
export function ayahWeights(ayat: string[], leadText?: string | null): number[] {
  const lengths = ayat.map((a) => Math.max(1, a.trim().length));
  // A leading unnumbered segment (the basmala) recited before ayah 1 shifts
  // every boundary later in the recording; weight it like ayah text.
  const lead = leadText ? Math.max(1, leadText.trim().length) : 0;
  const total = lead + lengths.reduce((s, n) => s + n, 0);
  let acc = lead;
  // Cumulative fraction at the END of each ayah.
  return lengths.map((n) => (acc += n) / total);
}

export function ayahAtProgress(cumulative: number[], fraction: number): number {
  if (!cumulative.length) return 0;
  const f = Math.min(1, Math.max(0, fraction));
  for (let i = 0; i < cumulative.length; i++) {
    if (f <= cumulative[i]) return i + 1; // 1-based ayah number
  }
  return cumulative.length;
}
