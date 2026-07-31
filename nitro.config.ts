import { defineNitroConfig } from "nitro/config";

// The SSR output is identical for every visitor (all user data lives
// client-side in localStorage), so page HTML is CDN-cacheable. On Vercel the
// edge network caches function responses that set s-maxage, so page views are
// served from the CDN instead of invoking a function on every request. On
// other targets (e.g. Lovable's Cloudflare sandbox) these are plain response
// headers and remain harmless.
// The app is usable fully anonymously, so browser-side hardening matters:
// these headers pin HTTPS, stop MIME sniffing, block framing (clickjacking),
// trim referrers, and deny powerful APIs except same-origin geolocation
// (used for the prayer-location picker in Settings).
const SECURITY = {
  "strict-transport-security": "max-age=63072000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "content-security-policy": "frame-ancestors 'none'",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "geolocation=(self), camera=(), microphone=(), payment=()",
};

const PAGE_CACHE = {
  headers: {
    "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    ...SECURITY,
  },
};

export default defineNitroConfig({
  routeRules: {
    "/": PAGE_CACHE,
    "/tasbeeh": PAGE_CACHE,
    "/analytics": PAGE_CACHE,
    "/settings": PAGE_CACHE,
    "/auth": PAGE_CACHE,
    "/read/**": PAGE_CACHE,
    // Admin stays uncached (per-session content) but fully hardened.
    "/admin": { headers: { "cache-control": "no-store", ...SECURITY } },
    "/**": { headers: SECURITY },
  },
});
