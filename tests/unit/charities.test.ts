import { describe, expect, it } from "vitest";
import {
  CHARITIES,
  CHARITY_REGIONS,
  charitiesFor,
  regionFromLocation,
} from "@/lib/charities";
import { DONATION_URL, supportEnabled } from "@/lib/support";

// The directory suggests real organizations for real money — the invariants
// here are integrity guarantees, not style checks.
describe("charity directory", () => {
  it("uses only https official domains with no tracking or affiliate params", () => {
    for (const c of CHARITIES) {
      expect(c.url.startsWith("https://"), c.name).toBe(true);
      expect(c.url, c.name).not.toMatch(/[?&#]/); // no query strings at all
      expect(c.url, c.name).not.toMatch(/utm_|ref=|affiliate/i);
    }
  });

  it("describes every organization in all three languages", () => {
    for (const c of CHARITIES) {
      expect(c.desc.en.length, c.name).toBeGreaterThan(10);
      expect(c.desc.fr.length, c.name).toBeGreaterThan(10);
      expect(c.desc.ar.length, c.name).toBeGreaterThan(10);
      expect(c.desc.ar).toMatch(/[؀-ۿ]/);
    }
  });

  it("makes no rating, ranking or registration claims in descriptions", () => {
    for (const c of CHARITIES) {
      for (const d of [c.desc.en, c.desc.fr]) {
        expect(d, c.name).not.toMatch(/best|top|#1|rated|guarantee|100%|registered charity no/i);
      }
    }
  });

  it("assigns every organization to a known region, none empty", () => {
    for (const c of CHARITIES) expect(CHARITY_REGIONS).toContain(c.region);
    for (const r of CHARITY_REGIONS) {
      expect(CHARITIES.some((c) => c.region === r), r).toBe(true);
    }
  });

  it("keeps each region a handful, not a directory dump", () => {
    for (const r of CHARITY_REGIONS) {
      expect(charitiesFor(r).length).toBeLessThanOrEqual(8);
      expect(charitiesFor(r).length).toBeGreaterThanOrEqual(3);
    }
  });

  it("includes the worldwide organizations in every regional view", () => {
    const worldwide = CHARITIES.filter((c) => c.region === "worldwide");
    for (const r of CHARITY_REGIONS) {
      const list = charitiesFor(r);
      for (const w of worldwide) expect(list).toContain(w);
    }
  });

  it("never lists the same URL twice", () => {
    const urls = CHARITIES.map((c) => c.url);
    expect(new Set(urls).size).toBe(urls.length);
  });
});

describe("region guess from stored location", () => {
  it("maps known cities to their regions and unknowns to worldwide", () => {
    expect(regionFromLocation(48.85, 2.35)).toBe("europe"); // Paris
    expect(regionFromLocation(40.7, -74)).toBe("north_america"); // New York
    expect(regionFromLocation(30.04, 31.24)).toBe("mena"); // Cairo
    expect(regionFromLocation(24.71, 46.68)).toBe("mena"); // Riyadh
    expect(regionFromLocation(-6.2, 106.85)).toBe("asia"); // Jakarta
    expect(regionFromLocation(undefined, undefined)).toBe("worldwide");
    expect(regionFromLocation(-33.87, 151.21)).toBe("worldwide"); // Sydney — no dedicated list
  });
});

describe("support link", () => {
  it("is enabled only by a real https donation URL — never an empty or insecure href", () => {
    // VITE_DONATION_URL may or may not be configured in the build environment.
    // The invariant either way: support surfaces show up iff the URL is a
    // well-formed https link, so no button can ever point at "" or http://.
    if (supportEnabled()) {
      expect(DONATION_URL).toMatch(/^https:\/\/\S+$/);
    } else {
      expect(/^https:\/\//.test(DONATION_URL)).toBe(false);
    }
  });
});
