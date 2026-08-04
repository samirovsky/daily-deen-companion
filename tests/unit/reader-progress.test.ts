// reader-progress touches localStorage — emulate the minimal surface in the
// node environment, mirroring how storage.ts uses it.
import { beforeEach, describe, expect, it } from "vitest";

const store = new Map<string, string>();
// storage.ts guards on `typeof window` and dispatches anomaly events on it.
(globalThis as Record<string, unknown>).window = globalThis;
(globalThis as Record<string, unknown>).dispatchEvent ??= () => true;
(globalThis as Record<string, unknown>).CustomEvent ??= class {
  constructor(public type: string) {}
};
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() {
    return store.size;
  },
};

const { recordReading, furthestToday, loadReaderPosition, saveReaderPosition } = await import(
  "@/lib/reader-progress"
);
const { loadLog, loadProfile, writeLocalProfile } = await import("@/lib/storage");

const today = new Date().toISOString().slice(0, 10);

describe("recordReading", () => {
  beforeEach(() => store.clear());

  it("credits the delta of furthest ayah, never double-counting", () => {
    recordReading(2, 10, 286);
    expect(loadLog(today).quran.readerAyat).toBe(10);
    recordReading(2, 8, 286); // scrolled back — no change
    expect(loadLog(today).quran.readerAyat).toBe(10);
    recordReading(2, 25, 286);
    expect(loadLog(today).quran.readerAyat).toBe(25);
    expect(furthestToday(2)).toBe(25);
  });

  it("tracks surahs independently", () => {
    recordReading(2, 5, 286);
    recordReading(67, 30, 30);
    const q = loadLog(today).quran;
    expect(q.readerAyat).toBe(35);
    expect(q.readerFurthest).toEqual({ "2": 5, "67": 30 });
  });

  it("auto-checks the surah-goal task when the surah is finished", () => {
    writeLocalProfile({ ...loadProfile(), surahGoals: [{ surah: 67, cadence: "daily" }] });
    expect(recordReading(67, 29, 30)).toBe(false);
    expect(loadLog(today).tasks["surah_goal_67"]).toBeUndefined();
    expect(recordReading(67, 30, 30)).toBe(true);
    expect(loadLog(today).tasks["surah_goal_67"]).toBe(true);
  });

  it("does not create a goal task when no goal exists for that surah", () => {
    expect(recordReading(112, 4, 4)).toBe(true); // finished, still reported
    expect(loadLog(today).tasks["surah_goal_112"]).toBeUndefined();
  });

  it("completion fires exactly once", () => {
    writeLocalProfile({ ...loadProfile(), surahGoals: [{ surah: 112, cadence: "daily" }] });
    expect(recordReading(112, 4, 4)).toBe(true);
    expect(recordReading(112, 4, 4)).toBe(false); // repeat is a no-op
    expect(loadLog(today).quran.readerAyat).toBe(4);
  });
});

describe("reader position", () => {
  beforeEach(() => store.clear());

  it("round-trips and validates", () => {
    saveReaderPosition(18, 45);
    expect(loadReaderPosition()).toMatchObject({ surah: 18, ayah: 45 });
    store.set("companion:reader-pos", "{corrupt");
    expect(loadReaderPosition()).toBeNull();
  });
});
