import { describe, expect, it } from "vitest";
import { dailyTarget, fractionOf, quranTotals } from "@/lib/quran-progress";
import { QURAN_TOTALS } from "@/lib/quran-data";
import { emptyLog, type DailyLog } from "@/lib/storage";

function pagesLog(date: string, pagesRead: number): DailyLog {
  return { ...emptyLog(date), quran: { pagesRead } };
}

function unitLog(date: string, amount: number, unit: "juz" | "ayat" | "surah"): DailyLog {
  return { ...emptyLog(date), quran: { pagesRead: 0, amount, unit } };
}

const MONTH_START = new Date("2026-07-01T00:00:00Z");

describe("fractionOf", () => {
  it("reads legacy pages-based logs against the 604-page mushaf", () => {
    expect(fractionOf(pagesLog("2026-07-10", 302))).toBeCloseTo(0.5, 5);
    expect(fractionOf(pagesLog("2026-07-10", 604))).toBeCloseTo(1, 5);
  });

  it("reads each modern unit against its own total", () => {
    expect(fractionOf(unitLog("2026-07-10", 15, "juz"))).toBeCloseTo(0.5, 5);
    expect(fractionOf(unitLog("2026-07-10", 3118, "ayat"))).toBeCloseTo(0.5, 5);
    expect(fractionOf(unitLog("2026-07-10", 57, "surah"))).toBeCloseTo(0.5, 5);
  });

  it("treats an empty log as zero progress", () => {
    expect(fractionOf(emptyLog("2026-07-10"))).toBe(0);
  });
});

describe("quranTotals", () => {
  it("keeps legacy pages counting after a unit switch", () => {
    const logs = [pagesLog("2026-07-10", 302)];
    expect(quranTotals(logs, "ayat", MONTH_START).currentUnits).toBe(3118);
    expect(quranTotals(logs, "juz", MONTH_START).currentUnits).toBe(15);
    expect(quranTotals(logs, "surah", MONTH_START).currentUnits).toBe(57);
  });

  it("adds legacy and modern logs into one khatm total", () => {
    const logs = [pagesLog("2026-07-10", 302), unitLog("2026-07-11", 15, "juz")];
    const totals = quranTotals(logs, "juz", MONTH_START);
    expect(totals.khatms).toBe(1);
    expect(totals.currentUnits).toBe(0);
    expect(totals.pct).toBe(0);
  });

  it("does not change an earned khatm when the unit changes", () => {
    const logs = [pagesLog("2026-07-10", 604), pagesLog("2026-07-11", 151)];
    for (const unit of ["juz", "ayat", "surah"] as const) {
      expect(quranTotals(logs, unit, MONTH_START).khatms).toBe(1);
      expect(quranTotals(logs, unit, MONTH_START).pct).toBe(25);
    }
  });

  it("counts only logs from the current month in the month total", () => {
    const logs = [pagesLog("2026-06-15", 604), pagesLog("2026-07-15", 302)];
    const totals = quranTotals(logs, "juz", MONTH_START);
    expect(totals.monthUnits).toBe(15);
    expect(totals.lifetimeUnits).toBe(45);
  });
});

describe("dailyTarget", () => {
  it("divides the unit total across the goal days, rounding up", () => {
    expect(dailyTarget("juz", 30)).toBe(1);
    expect(dailyTarget("ayat", 30)).toBe(Math.ceil(QURAN_TOTALS.ayat / 30));
    expect(dailyTarget("surah", 60)).toBe(2);
  });

  it("never returns a target below one unit", () => {
    expect(dailyTarget("juz", 365)).toBe(1);
  });
});
