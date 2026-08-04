import { describe, expect, it } from "vitest";
import { queueAyahAt } from "@/lib/recitation";

describe("queueAyahAt — exact sounding ayah from queue position", () => {
  it("reports ayah 0 during the basmala prelude", () => {
    expect(queueAyahAt(0, 1, 1)).toBe(0);
  });

  it("first real ayah follows the prelude", () => {
    expect(queueAyahAt(1, 1, 1)).toBe(1);
    expect(queueAyahAt(2, 1, 1)).toBe(2);
  });

  it("no prelude (Al-Fatiha, At-Tawbah, mid-surah ranges) starts at firstAyah", () => {
    expect(queueAyahAt(0, 1, 0)).toBe(1);
    expect(queueAyahAt(0, 255, 0)).toBe(255); // Ayat al-Kursi range
    expect(queueAyahAt(3, 255, 0)).toBe(258);
  });
});
