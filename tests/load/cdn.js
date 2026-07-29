// Load test A — the page-serving path (Vercel edge cache).
//
// This is the path that carries the overwhelming majority of traffic: the
// page shell is identical for every visitor, so it is served from the CDN
// and does not invoke a function. The test asserts that cached responses
// stay fast under sustained concurrency.
//
// Bounded on purpose. Defaults: 20 virtual users for 30 seconds — about
// 600-1,200 requests and a few MB of transfer. Do not raise these without
// updating tests/load/README.md, which documents what a run costs.
import http from "k6/http";
import { check, sleep } from "k6";
import { Rate } from "k6/metrics";

const BASE = __ENV.BASE_URL || "https://daily-deen-companion.vercel.app";
const cacheHits = new Rate("cdn_cache_hits");

export const options = {
  scenarios: {
    pages: {
      executor: "constant-vus",
      vus: Number(__ENV.VUS || 20),
      duration: __ENV.DURATION || "30s",
    },
  },
  thresholds: {
    // The edge should answer well inside the app's 200 ms budget.
    http_req_duration: ["p(95)<500"],
    http_req_failed: ["rate<0.01"],
    cdn_cache_hits: ["rate>0.90"],
  },
};

const ROUTES = ["/", "/settings", "/analytics", "/tasbeeh", "/read/67"];

export default function () {
  const route = ROUTES[Math.floor(Math.random() * ROUTES.length)];
  const res = http.get(`${BASE}${route}`, { tags: { route } });
  check(res, {
    "status is 200": (r) => r.status === 200,
    "html returned": (r) => String(r.headers["Content-Type"] || "").includes("text/html"),
  });
  cacheHits.add(String(res.headers["X-Vercel-Cache"] || "").toUpperCase() === "HIT");
  sleep(1);
}
