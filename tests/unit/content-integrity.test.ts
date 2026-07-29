import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { QURAN_TOTALS, SURAHS, surahByNumber } from "@/lib/quran-data";
import { guidanceFor } from "@/lib/guidance";
import { dailyContent, TASBEEH_PRESETS } from "@/lib/content";
import { hijriToGregorian, gregorianToHijri, isWhiteDay, HIJRI_MONTHS, HIJRI_MONTHS_AR } from "@/lib/hijri";
import { RECITERS } from "@/lib/recitation";

const ARABIC = /[؀-ۿ]/;

describe("Quran metadata", () => {
  it("lists 114 surahs numbered 1..114", () => {
    expect(SURAHS).toHaveLength(114);
    SURAHS.forEach((s, i) => expect(s.n).toBe(i + 1));
  });

  it("ayah counts sum to 6236 and match the unit totals", () => {
    const sum = SURAHS.reduce((s, x) => s + x.ayat, 0);
    expect(sum).toBe(6236);
    expect(QURAN_TOTALS.ayat).toBe(sum);
    expect(QURAN_TOTALS.surah).toBe(SURAHS.length);
    expect(QURAN_TOTALS.juz).toBe(30);
  });

  it("gives every surah an Arabic name and a transliteration", () => {
    for (const s of SURAHS) {
      expect(s.arabic).toMatch(ARABIC);
      expect(s.translit.length).toBeGreaterThan(1);
    }
  });

  it("knows well-known ayah counts", () => {
    expect(surahByNumber(1)?.ayat).toBe(7);
    expect(surahByNumber(2)?.ayat).toBe(286);
    expect(surahByNumber(18)?.ayat).toBe(110);
    expect(surahByNumber(67)?.ayat).toBe(30);
    expect(surahByNumber(114)?.ayat).toBe(6);
  });
});

describe("bundled Quran text", () => {
  it("ships one file per surah whose length matches the metadata", () => {
    let total = 0;
    for (const s of SURAHS) {
      const ayat = JSON.parse(
        readFileSync(new URL(`../../public/quran/${s.n}.json`, import.meta.url), "utf8"),
      ) as string[];
      expect(ayat, `surah ${s.n}`).toHaveLength(s.ayat);
      total += ayat.length;
    }
    expect(total).toBe(6236);
  });

  it("contains only Arabic scripture, with no byte-order marks or empty ayat", () => {
    for (const n of [1, 2, 18, 67, 114]) {
      const ayat = JSON.parse(
        readFileSync(new URL(`../../public/quran/${n}.json`, import.meta.url), "utf8"),
      ) as string[];
      for (const ayah of ayat) {
        expect(ayah.trim().length).toBeGreaterThan(0);
        expect(ayah).toMatch(ARABIC);
        expect(ayah).not.toContain("﻿");
      }
    }
  });
});

describe("audio policy", () => {
  const KEYS = [
    "adhkar_morning",
    "adhkar_evening",
    "adhkar_sleep",
    "adhkar_salah",
    "istighfar",
    "salawat",
    "tahlil",
    "hawqala",
    "subhan_azim",
    "rawatib",
    "surah_18",
    "surah_67",
    "surah_generic",
    "tadabbur",
  ];

  it("resolves every guidance key used by the app", () => {
    for (const key of KEYS) expect(guidanceFor(key), key).toBeDefined();
  });

  it("serves every recording over https", () => {
    for (const key of KEYS) {
      const g = guidanceFor(key)!;
      if (g.chapterAudioUrl) expect(g.chapterAudioUrl.startsWith("https://")).toBe(true);
      for (const item of g.items) {
        if (item.audioUrl) expect(item.audioUrl.startsWith("https://"), item.audioUrl).toBe(true);
      }
      for (const ev of g.why) {
        if (ev.audioUrl) expect(ev.audioUrl.startsWith("https://"), ev.audioUrl).toBe(true);
      }
    }
  });

  it("never lets two entries share one recording", () => {
    // Two controls pointing at one file made a single icon appear to play
    // both, and hid the fact that one of them had no recording of its own.
    const seen = new Map<string, string>();
    for (const key of KEYS) {
      const g = guidanceFor(key)!;
      const all = [
        ...g.items.map((x, i) => ({ url: x.audioUrl, where: `${key}:item:${i}` })),
        ...g.why.map((x, i) => ({ url: x.audioUrl, where: `${key}:why:${i}` })),
      ];
      for (const { url, where } of all) {
        if (!url) continue;
        expect(seen.has(url), `${url} used by both ${seen.get(url)} and ${where}`).toBe(false);
        seen.set(url, where);
      }
    }
  });

  it("never plays the morning dhikr under the evening text", () => {
    // Regression: the evening "amsayna" entry pointed at the morning
    // "asbahna" recording. The source has no evening recording, so this
    // entry must carry no audio at all.
    const evening = guidanceFor("adhkar_evening")!;
    const amsayna = evening.items.find((i) => i.arabic.includes("أَمْسَيْنَا"));
    expect(amsayna).toBeDefined();
    expect(amsayna!.audioUrl).toBeUndefined();

    const morning = guidanceFor("adhkar_morning")!;
    const asbahna = morning.items.find((i) => i.arabic.includes("أَصْبَحْنَا"));
    expect(asbahna!.audioUrl).toBeDefined();
  });

  it("keeps every religious text in Arabic with a translation that never replaces it", () => {
    for (const key of KEYS) {
      const g = guidanceFor(key)!;
      for (const item of g.items) {
        expect(item.arabic, key).toMatch(ARABIC);
        expect(item.en.length).toBeGreaterThan(0);
        expect(item.fr.length).toBeGreaterThan(0);
      }
      for (const ev of g.why) {
        expect(ev.arabic, key).toMatch(ARABIC);
        expect(ev.ref.length, key).toBeGreaterThan(0); // evidence must be cited
      }
    }
  });

  it("keeps daily content Arabic-first with both translations and a reference", () => {
    for (let day = 0; day < 366; day++) {
      const c = dailyContent(new Date(2026, 0, 1 + day));
      expect(c.arabic).toMatch(ARABIC);
      expect(c.translation.length).toBeGreaterThan(0);
      expect(c.translation_fr.length).toBeGreaterThan(0);
      expect(c.reference.length).toBeGreaterThan(0);
      if (c.quran) {
        expect(c.quran.surah).toBeGreaterThanOrEqual(1);
        expect(c.quran.ayah).toBeLessThanOrEqual(surahByNumber(c.quran.surah)!.ayat);
      }
    }
  });

  it("keeps every tasbeeh preset in Arabic with a positive target", () => {
    for (const p of TASBEEH_PRESETS) {
      expect(p.arabic).toMatch(ARABIC);
      expect(p.target).toBeGreaterThan(0);
    }
  });

  it("points every reciter at https audio bases", () => {
    expect(RECITERS).toHaveLength(3);
    for (const r of RECITERS) {
      expect(r.ayahBase.startsWith("https://")).toBe(true);
      expect(r.surahBase.startsWith("https://")).toBe(true);
      expect(r.arabic).toMatch(ARABIC);
    }
  });
});

describe("hijri conversion", () => {
  it("round-trips Gregorian → Hijri → Gregorian across a year", () => {
    for (let i = 0; i < 365; i += 7) {
      const g = new Date(2026, 0, 1 + i);
      const h = gregorianToHijri(g);
      const back = hijriToGregorian(h.year, h.month, h.day);
      expect(back.getFullYear()).toBe(g.getFullYear());
      expect(back.getMonth()).toBe(g.getMonth());
      expect(back.getDate()).toBe(g.getDate());
    }
  });

  it("produces valid month and day ranges", () => {
    for (let i = 0; i < 365; i += 11) {
      const h = gregorianToHijri(new Date(2026, 0, 1 + i));
      expect(h.month).toBeGreaterThanOrEqual(1);
      expect(h.month).toBeLessThanOrEqual(12);
      expect(h.day).toBeGreaterThanOrEqual(1);
      expect(h.day).toBeLessThanOrEqual(30);
    }
  });

  it("marks the white days as Hijri 13, 14 and 15", () => {
    for (let i = 0; i < 200; i++) {
      const d = new Date(2026, 0, 1 + i);
      const h = gregorianToHijri(d);
      expect(isWhiteDay(d)).toBe([13, 14, 15].includes(h.day));
    }
  });

  it("names all twelve Hijri months in both scripts", () => {
    expect(HIJRI_MONTHS).toHaveLength(12);
    expect(HIJRI_MONTHS_AR).toHaveLength(12);
    for (const name of HIJRI_MONTHS_AR) expect(name).toMatch(ARABIC);
  });
});
