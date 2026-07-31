import { describe, expect, it } from "vitest";
import { FALLBACK_SITE_URL, absUrl, canonical, siteUrl } from "@/lib/site";
import {
  DISALLOWED_ROUTES,
  PUBLIC_ROUTES,
  buildRobots,
  buildSitemap,
} from "@/lib/seo-files";

describe("site origin", () => {
  it("falls back to the production vercel.app URL when VITE_SITE_URL is unset", () => {
    // Test env has no VITE_SITE_URL, mirroring a build before the domain exists.
    expect(siteUrl()).toBe(FALLBACK_SITE_URL);
    expect(siteUrl().startsWith("https://")).toBe(true);
    expect(siteUrl().endsWith("/")).toBe(false);
  });

  it("builds absolute URLs and canonical links from the origin", () => {
    expect(absUrl("/tasbeeh")).toBe(`${FALLBACK_SITE_URL}/tasbeeh`);
    expect(canonical("/read/2")).toEqual({
      rel: "canonical",
      href: `${FALLBACK_SITE_URL}/read/2`,
    });
  });
});

describe("robots.txt / sitemap.xml", () => {
  const site = "https://example.test";

  it("keeps private pages out of the sitemap and disallowed in robots", () => {
    const robots = buildRobots(site);
    const sitemap = buildSitemap(site);
    for (const r of DISALLOWED_ROUTES) {
      expect(robots).toContain(`Disallow: ${r}`);
      expect(sitemap).not.toContain(`<loc>${site}${r}</loc>`);
    }
    expect(PUBLIC_ROUTES).not.toContain("/admin");
    expect(PUBLIC_ROUTES).not.toContain("/auth");
  });

  it("lists the app pages and all 114 surah reader pages", () => {
    const sitemap = buildSitemap(site);
    expect(sitemap).toContain(`<loc>${site}/</loc>`);
    expect(sitemap).toContain(`<loc>${site}/read/1</loc>`);
    expect(sitemap).toContain(`<loc>${site}/read/114</loc>`);
    expect(sitemap).not.toContain(`<loc>${site}/read/115</loc>`);
    expect((sitemap.match(/<url>/g) ?? []).length).toBe(PUBLIC_ROUTES.length);
  });

  it("points robots at the sitemap on the same origin", () => {
    expect(buildRobots(site)).toContain(`Sitemap: ${site}/sitemap.xml`);
  });
});
