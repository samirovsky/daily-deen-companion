import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LANGS, localeFor, translate, type Lang } from "@/lib/i18n";

// The dictionaries live one file per language in src/lib/locales; parity is
// checked against those files: a missing translation fails the build.
function dictKeys(name: string): Set<string> {
  const src = readFileSync(
    new URL(`../../src/lib/locales/${name}.ts`, import.meta.url),
    "utf8",
  );
  const start = src.indexOf(`const ${name}: Record<string, string> = {`);
  expect(start, `dictionary ${name} not found`).toBeGreaterThan(-1);
  const end = src.indexOf("\n};", start);
  const body = src.slice(start, end);
  return new Set([...body.matchAll(/^\s*"?([\w.]+)"?:/gm)].map((m) => m[1]));
}

const en = dictKeys("en");
const fr = dictKeys("fr");
const ar = dictKeys("ar");
const es = dictKeys("es");

describe("i18n dictionaries", () => {
  it("exposes exactly the four supported languages", () => {
    expect(LANGS.map((l) => l.key)).toEqual(["en", "fr", "ar", "es"]);
  });

  it("has a non-trivial number of keys", () => {
    expect(en.size).toBeGreaterThan(150);
  });

  it("French has every English key", () => {
    expect([...en].filter((k) => !fr.has(k))).toEqual([]);
  });

  it("Arabic has every English key", () => {
    expect([...en].filter((k) => !ar.has(k))).toEqual([]);
  });

  it("Spanish has every English key", () => {
    expect([...en].filter((k) => !es.has(k))).toEqual([]);
  });

  it("has no keys the English dictionary lacks", () => {
    expect([...fr].filter((k) => !en.has(k))).toEqual([]);
    expect([...ar].filter((k) => !en.has(k))).toEqual([]);
    expect([...es].filter((k) => !en.has(k))).toEqual([]);
  });
});

describe("translate", () => {
  it("returns a different string per language for the same key", () => {
    const values = (["en", "fr", "ar", "es"] as Lang[]).map((l) => translate(l, "nav.settings"));
    expect(new Set(values).size).toBe(4);
  });

  it("interpolates named parameters", () => {
    expect(translate("en", "quran.goal", { n: 30 })).toContain("30");
    expect(translate("fr", "quran.goal", { n: 30 })).toContain("30");
    expect(translate("ar", "quran.goal", { n: 30 })).toContain("30");
  });

  it("leaves no unreplaced placeholders when every parameter is supplied", () => {
    for (const lang of ["en", "fr", "ar"] as Lang[]) {
      expect(translate(lang, "prayer.in", { name: "Fajr", time: "10 min" })).not.toMatch(/\{\w+\}/);
      expect(translate(lang, "reader.ayahOf", { a: 3, b: 7 })).not.toMatch(/\{\w+\}/);
      expect(translate(lang, "admin.lastDays", { n: 7 })).not.toMatch(/\{\w+\}/);
    }
  });

  it("falls back to the key itself when it does not exist", () => {
    expect(translate("en", "does.not.exist")).toBe("does.not.exist");
  });

  it("maps languages to locales, with Arabic driving RTL", () => {
    expect(localeFor("en")).toBe("en-US");
    expect(localeFor("fr")).toBe("fr-FR");
    expect(localeFor("ar")).toBe("ar");
  });
});
