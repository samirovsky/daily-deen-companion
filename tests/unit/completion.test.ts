import { describe, expect, it } from "vitest";
import { completionPct, emptyLog, isProductiveDay, type DailyLog } from "@/lib/storage";

const FARD = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
const RAWATIB = ["fajr", "dhuhr", "maghrib", "isha"] as const;

function log(mut: (l: DailyLog) => void): DailyLog {
  const l = emptyLog("2026-07-29");
  mut(l);
  return l;
}

describe("completionPct weight ladder", () => {
  it("is 0 for an untouched day", () => {
    expect(completionPct(emptyLog("2026-07-29"))).toBe(0);
  });

  it("is 60 for the five fard alone — voluntary practice is required for more", () => {
    const l = log((x) => FARD.forEach((k) => (x.prayers[k].farz = true)));
    expect(completionPct(l)).toBe(60);
  });

  it("is 80 for all fard plus all rawatib", () => {
    const l = log((x) => {
      FARD.forEach((k) => (x.prayers[k].farz = true));
      RAWATIB.forEach((k) => (x.prayers[k].sunnah = true));
    });
    expect(completionPct(l)).toBe(80);
  });

  it("reaches 100 with fard, rawatib, and any three voluntary extras", () => {
    // The salah card alone can complete the day: duha + witr + tahajjud
    // suffice, and nafilah rak'at can substitute for any one of them.
    const l = log((x) => {
      FARD.forEach((k) => (x.prayers[k].farz = true));
      RAWATIB.forEach((k) => (x.prayers[k].sunnah = true));
      x.prayers.duha = true;
      x.prayers.witr = true;
      x.prayers.tahajjud = true;
    });
    expect(completionPct(l)).toBe(100);
    const viaNafilah = log((x) => {
      FARD.forEach((k) => (x.prayers[k].farz = true));
      RAWATIB.forEach((k) => (x.prayers[k].sunnah = true));
      x.prayers.duha = true;
      x.prayers.witr = true;
      x.nafilahRakat = 2;
    });
    expect(completionPct(viaNafilah)).toBe(100);
  });

  it("counts each fard proportionally", () => {
    const l = log((x) => {
      x.prayers.fajr.farz = true;
      x.prayers.dhuhr.farz = true;
    });
    expect(completionPct(l)).toBe(24); // 2/5 of 60
  });

  it("ignores a nafilah entry below one pair of rak'at", () => {
    const one = log((x) => (x.nafilahRakat = 1));
    const pair = log((x) => (x.nafilahRakat = 2));
    expect(completionPct(one)).toBe(0);
    expect(completionPct(pair)).toBe(7); // 1/3 of 20
  });

  it("asr has no rawatib and cannot contribute a sunnah share", () => {
    const l = log((x) => (x.prayers.asr.sunnah = true));
    expect(completionPct(l)).toBe(0);
  });

  it("never exceeds 100", () => {
    const l = log((x) => {
      FARD.forEach((k) => {
        x.prayers[k].farz = true;
        x.prayers[k].sunnah = true;
      });
      x.prayers.duha = true;
      x.prayers.witr = true;
      x.prayers.tahajjud = true;
      x.nafilahRakat = 100;
    });
    expect(completionPct(l)).toBeLessThanOrEqual(100);
  });
});

describe("isProductiveDay (streak rule, unchanged)", () => {
  it("requires three fard", () => {
    const two = log((x) => {
      x.prayers.fajr.farz = true;
      x.prayers.dhuhr.farz = true;
    });
    const three = log((x) => {
      x.prayers.fajr.farz = true;
      x.prayers.dhuhr.farz = true;
      x.prayers.asr.farz = true;
    });
    expect(isProductiveDay(two)).toBe(false);
    expect(isProductiveDay(three)).toBe(true);
  });

  it("is not satisfied by voluntary prayers alone", () => {
    const l = log((x) => {
      x.prayers.duha = true;
      x.prayers.witr = true;
      x.prayers.tahajjud = true;
      x.nafilahRakat = 12;
    });
    expect(isProductiveDay(l)).toBe(false);
  });
});
