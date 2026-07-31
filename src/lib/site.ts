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

export function absUrl(path: string): string {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

// Canonical link for a route's head(). Query strings never carry content in
// this app, so canonicals are always the bare path.
export function canonical(path: string) {
  return { rel: "canonical", href: absUrl(path) };
}
