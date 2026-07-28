import { defineNitroConfig } from "nitro/config";

// The SSR output is identical for every visitor (all user data lives
// client-side in localStorage), so page HTML is CDN-cacheable. On Vercel the
// edge network caches function responses that set s-maxage, so page views are
// served from the CDN instead of invoking a function on every request. On
// other targets (e.g. Lovable's Cloudflare sandbox) these are plain response
// headers and remain harmless.
const PAGE_CACHE = {
  headers: {
    "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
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
  },
});
