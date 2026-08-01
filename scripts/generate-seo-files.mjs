// Writes public/robots.txt and public/sitemap.xml before every build.
// The origin comes from VITE_SITE_URL (set it in Vercel once a custom domain
// exists); until then the production vercel.app URL is used.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FALLBACK = "https://daily-deen-companion.vercel.app";
const raw = (process.env.VITE_SITE_URL ?? "").trim();
const site = /^https:\/\/[^/]+/.test(raw) ? raw.replace(/\/+$/, "") : FALLBACK;

const disallowed = ["/admin", "/auth"];
const routes = [
  "/",
  "/privacy",
  "/tasbeeh",
  "/analytics",
  "/settings",
  ...Array.from({ length: 114 }, (_, i) => `/read/${i + 1}`),
];

const robots = [
  "User-agent: *",
  ...disallowed.map((r) => `Disallow: ${r}`),
  "Allow: /",
  "",
  `Sitemap: ${site}/sitemap.xml`,
  "",
].join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
  .map((p) => `  <url><loc>${site}${p === "/" ? "/" : p}</loc></url>`)
  .join("\n")}\n</urlset>\n`;

mkdirSync(join(root, "public"), { recursive: true });
writeFileSync(join(root, "public", "robots.txt"), robots);
writeFileSync(join(root, "public", "sitemap.xml"), sitemap);
console.log(`[seo] robots.txt + sitemap.xml written for ${site} (${routes.length} URLs)`);
