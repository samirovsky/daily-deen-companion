import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { needsBasmalaAudio, splitBasmala } from "@/lib/basmala";
import { refAr } from "@/lib/refs-ar";
import { fractionOf } from "@/lib/quran-progress";
import { emptyLog } from "@/lib/storage";

const surah = (n: number): string[] =>
  JSON.parse(readFileSync(join(__dirname, `../../public/quran/${n}.json`), "utf8"));

describe("splitBasmala", () => {
  it("splits the basmala off verse 1 for a regular surah", () => {
    const raw = surah(2);
    const { basmala, ayat } = splitBasmala(2, raw);
    expect(basmala).toBeTruthy();
    expect(basmala!.split(" ")).toHaveLength(4); // the four words of the basmala
    expect(ayat).toHaveLength(raw.length);
    expect(ayat[0].length).toBe(raw[0].length - basmala!.length - 1);
    expect(`${basmala} ${ayat[0]}`).toBe(raw[0]); // exact text preserved
  });

  it("keeps Al-Fatiha's basmala as its numbered verse 1", () => {
    const raw = surah(1);
    const { basmala, ayat } = splitBasmala(1, raw);
    expect(basmala).toBeNull();
    expect(ayat[0]).toBe(raw[0]);
  });

  it("At-Tawbah has no basmala at all", () => {
    const raw = surah(9);
    const { basmala, ayat } = splitBasmala(9, raw);
    expect(basmala).toBeNull();
    expect(ayat[0]).toBe(raw[0]);
  });

  it("handles the shadda variant (surahs 95 and 97)", () => {
    for (const n of [95, 97]) {
      const raw = surah(n);
      const { basmala, ayat } = splitBasmala(n, raw);
      expect(basmala, `surah ${n}`).toBeTruthy();
      // Exact roundtrip: nothing lost, nothing rewritten.
      expect(`${basmala} ${ayat[0]}`).toBe(raw[0]);
      // The split point is after the basmala's fourth word.
      expect(basmala!.split(" ")).toHaveLength(4);
    }
  });

  it("every surah except 1 and 9 yields a basmala line", () => {
    for (let n = 2; n <= 114; n++) {
      if (n === 9) continue;
      expect(splitBasmala(n, surah(n)).basmala, `surah ${n}`).toBeTruthy();
    }
  });

  it("audio prelude applies to every surah except 1 and 9", () => {
    expect(needsBasmalaAudio(1)).toBe(false);
    expect(needsBasmalaAudio(9)).toBe(false);
    expect(needsBasmalaAudio(2)).toBe(true);
    expect(needsBasmalaAudio(114)).toBe(true);
  });
});

describe("refAr", () => {
  it("renders hadith collections in Arabic with Arabic-Indic numbers", () => {
    expect(refAr("Sahih al-Bukhari 1")).toBe("صحيح البخاري (١)");
    expect(refAr("Sahih Muslim 2699")).toBe("صحيح مسلم (٢٦٩٩)");
    expect(refAr("Sunan Abi Dawud 4811")).toBe("سنن أبي داود (٤٨١١)");
  });

  it("renders surah references with the canonical Arabic surah name", () => {
    expect(refAr("Surah Al-Baqarah 2:152")).toBe("سورة البقرة، الآية ١٥٢");
    expect(refAr("Surah Ad-Duha 93:7")).toContain("سورة الضحى");
  });

  it("falls back to the original string for unknown formats", () => {
    expect(refAr("Some Unknown Book 5")).toBe("Some Unknown Book 5");
  });
});

describe("reader progress credit in fractionOf", () => {
  it("adds reader ayat on top of manual progress without overlap", () => {
    const log = emptyLog("2026-08-04");
    log.quran = { pagesRead: 0, amount: 1, unit: "juz", readerAyat: 6236 / 2 };
    expect(fractionOf(log)).toBeCloseTo(1 / 30 + 0.5, 10);
  });

  it("reader ayat alone also count", () => {
    const log = emptyLog("2026-08-04");
    log.quran = { pagesRead: 0, readerAyat: 6236 };
    expect(fractionOf(log)).toBeCloseTo(1, 10);
  });
});
