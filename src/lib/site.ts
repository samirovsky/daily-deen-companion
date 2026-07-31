// Canonical site origin. Never hardcode a domain in routes or components —
// when the custom domain is bought, setting VITE_SITE_URL in Vercel (and
// redeploying) switches every absolute URL, canonical tag, robots.txt and
// sitemap entry at once.
export const FALLBACK_SITE_URL = "https://daily-deen-companion.vercel.app";

export function siteUrl(): string {
  const raw = ((import.meta.env?.VITE_SITE_URL as string) ?? "").trim();
  if (/^https:\/\/[^/]+/.test(raw)) return raw.replace(/\/+$/, "");
  return FALLBACK_SITE_URL;
}

// Query strings never carry content in this app, so the canonical URL of any
// route is siteUrl + bare pathname. The root shell renders the canonical tag
// (route-level head links don't reach the server-rendered HTML).
export function absUrl(path: string): string {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}
