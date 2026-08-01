// Pure builders for robots.txt and sitemap.xml. scripts/generate-seo-files.mjs
// re-implements these at build time (this module keeps the logic unit-testable
// without executing the script).

// Public, indexable routes. /admin and /auth are deliberately absent: admin is
// private, and the sign-in page has no standalone search value.
export const PUBLIC_ROUTES: string[] = [
  "/",
  "/privacy",
  "/tasbeeh",
  "/analytics",
  "/settings",
  ...Array.from({ length: 114 }, (_, i) => `/read/${i + 1}`),
];

export const DISALLOWED_ROUTES = ["/admin", "/auth"];

export function buildRobots(site: string): string {
  return [
    "User-agent: *",
    ...DISALLOWED_ROUTES.map((r) => `Disallow: ${r}`),
    "Allow: /",
    "",
    `Sitemap: ${site}/sitemap.xml`,
    "",
  ].join("\n");
}

export function buildSitemap(site: string): string {
  const urls = PUBLIC_ROUTES.map(
    (path) => `  <url><loc>${site}${path === "/" ? "/" : path}</loc></url>`,
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
