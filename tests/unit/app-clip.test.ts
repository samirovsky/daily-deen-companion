import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TASBEEH_PRESETS } from "@/lib/content";

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

describe("App Clip", () => {
  it("offers exactly the dhikr of the full app", () => {
    const pattern = /Dhikr\(id: "([^"]+)", arabic: "([^"]+)", label: "([^"]+)", target: (\d+)\)/g;
    const clip = [...read("ios/App/Clip/Dhikr.swift").matchAll(pattern)].map(
      ([, key, arabic, label, target]) => ({ key, arabic, label, target: Number(target) }),
    );
    expect(clip).toEqual(TASBEEH_PRESETS);
  });

  it("is translated into every language of the app", () => {
    const { strings } = JSON.parse(read("ios/App/Clip/Localizable.xcstrings"));
    for (const [key, entry] of Object.entries<{ localizations: object }>(strings)) {
      expect(Object.keys(entry.localizations).sort(), key).toEqual(["ar", "es", "fr"]);
    }
  });
});
