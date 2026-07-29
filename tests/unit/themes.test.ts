import { describe, expect, it } from "vitest";
import {
  APP_THEMES,
  LIGHT_THEMES,
  effectiveTheme,
  resolveDark,
  themeFor,
} from "@/lib/themes";

// Day/night regression suite: "night mode not working" meant the reader kept
// its own light palette and there was no mode concept at all.
describe("appearance resolution", () => {
  it("night always resolves dark, day never does", () => {
    expect(resolveDark("night")).toBe(true);
    expect(resolveDark("day")).toBe(false);
  });

  it("night mode renders the dark palette regardless of the chosen palette", () => {
    for (const palette of ["sanctuary", "olive", "azure", "midnight"] as const) {
      expect(effectiveTheme("night", palette).dark).toBe(true);
    }
  });

  it("day mode renders the chosen light palette", () => {
    expect(effectiveTheme("day", "olive").key).toBe("olive");
    expect(effectiveTheme("day", "azure").key).toBe("azure");
    expect(effectiveTheme("day", undefined).key).toBe("sanctuary");
  });

  it("day mode never renders a dark palette, even if one is stored", () => {
    // A stored "midnight" palette from before modes existed must not force
    // dark once the user explicitly picks day.
    expect(effectiveTheme("day", "midnight").dark).toBe(false);
  });

  it("a legacy midnight palette with no mode set still means night", () => {
    expect(effectiveTheme(undefined, "midnight").dark).toBe(true);
  });
});

describe("palette catalogue", () => {
  it("has exactly one dark palette and offers the light ones for day mode", () => {
    expect(APP_THEMES.filter((t) => t.dark)).toHaveLength(1);
    expect(LIGHT_THEMES.every((t) => !t.dark)).toBe(true);
    expect(LIGHT_THEMES.length).toBeGreaterThanOrEqual(3);
  });

  it("falls back to the default palette for unknown keys", () => {
    expect(themeFor(undefined).key).toBe("sanctuary");
  });

  it("gives every palette a complete variable set", () => {
    for (const t of APP_THEMES) {
      for (const v of [t.ink, t.sand, t.parchment, t.gold, t.goldSoft, t.foreground, t.card, t.surface, t.surfaceBorder]) {
        expect(v).toMatch(/^oklch\(/);
      }
    }
  });
});
