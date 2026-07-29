# Architecture & Scaling

How Daily Deen Companion serves users cheaply today and scales to millions of
daily active users (DAU) without redesign.

## Architecture

```
Browser (localStorage = primary store, app fully usable offline/signed-out)
   │
   ├── HTML/JS/CSS ──► Vercel Edge CDN
   │                   • static assets: immutable cache
   │                   • page HTML: s-maxage=3600 + stale-while-revalidate
   │                     (SSR output is user-agnostic → cached at the edge,
   │                      functions only run on cache misses)
   │
   └── Data ─────────► Supabase (PostgREST + built-in Supavisor pooling, RLS)
                       • daily_logs: 1 JSONB row per user per day
                       • profiles: 1 row per user (settings + language)
```

**Vercel never sits in the data path.** Reads/writes go browser → Supabase
directly, secured by row-level security. A Vercel API layer in between would
add one network hop, one function invocation per operation, and nothing else.

### Write path (src/lib/sync.ts)

Every interaction saves to localStorage instantly (zero-latency UX) and marks
the date dirty. A 4-second debounced flush upserts **all dirty dates in one
batched request**. A `keepalive` flush on `pagehide`/`visibilitychange`
protects the final interval; failures re-mark dirty and retry on the next
save or `online` event.

Measured: a burst of 17 interactions (5 prayer toggles, 10 Quran increments,
2 extra prayers) produced **exactly 1 write** (~740 B row). The previous
implementation would have produced 17.

### Read path

On app start / sign-in with a session: one query pulls rows with
`updated_at > lastPullCursor` (cursor kept per-user in localStorage) and
adopts rows for dates the device has never seen. A fresh device restores the
full history in one round trip; a warm device usually pulls 0 rows.

Measured query plan (`EXPLAIN ANALYZE`, hot path):

```
Index Scan using idx_daily_logs_user_updated  (actual time=0.003..0.003)
Execution Time: 0.085 ms
```

## Measured numbers (2026-07-27)

| Metric | Value |
|---|---|
| Writes per 17-interaction burst | 1 batched upsert (was 17) |
| Upsert row payload | ~740 B (full-day log ~660 B JSON) |
| Incremental pull | index scan, 0.085 ms execution |
| Requests per signed-in session | 1 pull + ~1–3 batched writes (+1 auth token/hour) |
| Requests per signed-out session | 0 data requests |
| Client assets | ~824 KB raw, largest chunk 80 KB (13.7 KB gz) |
| Cloud row vs local state | byte-identical (verified) |
| Deployed page latency (edge cache HIT) | p50 58 ms, p95 115 ms (30 samples) |
| Hashed assets | `max-age=31536000, immutable` |

## Load test results (2026-07-29)

Measured with the k6 scripts in `tests/load/`, run manually from one home
connection in France against production. These are bounded runs; see
`tests/load/README.md` for what each costs.

**A. Page path — 20 virtual users, 30 s, 5 routes** (`tests/load/cdn.js`)

| Metric | Result | Threshold |
|---|---|---|
| Requests | 500, 0 failed | error rate < 1 % ✅ |
| Edge cache hit rate | **100 %** (500/500) | > 90 % ✅ |
| Latency | median 89 ms, p95 **328 ms**, max 889 ms | p95 < 500 ms ✅ |
| Transfer | 10 MB total | — |

Every request was served from the Vercel edge cache; no function ran. The
p95 here is higher than the 115 ms measured with sequential requests earlier
because it includes TLS and DNS setup for 20 concurrent clients on a
residential link — it measures the client's experience, not edge compute.

**B. Write path — 5 virtual users, 30 s, one batched upsert per 4 s**
(`tests/load/write-path.js`, against a synthetic account, deleted afterwards)

| Metric | Result | Threshold |
|---|---|---|
| Batched upserts | 40 (~120 rows), 0 failed | error rate < 1 % ✅ |
| Upsert latency | median 128 ms, p95 **214 ms** | p95 < 1000 ms ✅ |
| Transfer | 79 KB sent | — |

This exercises the same request shape `src/lib/sync.ts` produces, at the
per-user write rate this document projects.

### What these results do and do not show

They show that **page serving is absorbed by the CDN** (100 % hit rate, no
function invocations) and that **each user's database traffic is a small,
constant number of batched writes** that Postgres answers in ~130 ms at the
projected rate. Those two properties are what make the architecture scale:
adding users adds cached edge reads, not compute, and per-user write volume
stays flat regardless of how much someone taps.

They do **not** demonstrate a specific population capacity. A run bounded at
20 virtual users is evidence about latency and cache behaviour under
concurrency — nothing more. No test performed here validates the app for
millions, let alone billions, of simultaneous users, and this document does
not claim it does. The honest ceiling is the one described below: a single
Supabase Postgres instance, whose limits and mitigation path are stated in
"The next bottlenecks".

## Expected cost by scale

Assumptions: ~2 sessions/DAU/day, ~5–10 batched writes/DAU/day, page HTML
served from CDN cache, ~100 KB average transfer/DAU/day (browser-cached
assets).

| Scale | Vercel | Supabase | Total/mo |
|---|---|---|---|
| 1k DAU | Hobby $0 (≪100 GB bandwidth) | Free tier $0 | **~$0** |
| 100k DAU | Pro $20 + ~$30 bandwidth (~300 GB) | Pro $25 + small compute (~$25) | **~$100** |
| 1M DAU | Pro + ~3 TB bandwidth ≈ $350–500 | Pro + medium compute ≈ $150–500; auth MAU (see below) | **~$500–1,000 + auth** |

Costs scale linearly with traffic: compute is near-flat (CDN cache absorbs
page views; writes are batched), bandwidth and database usage grow with DAU.

## The next bottlenecks beyond ~1M DAU

1. **Supabase Auth MAU pricing** — beyond the included 100k MAU, roughly
   $0.003/MAU/month (~$3k/mo at 1M signed-in users). This dominates all other
   costs. Mitigations: the app is fully functional signed-out (local-first),
   so only sync users count; or move auth to a flat-cost provider while
   keeping Postgres.
2. **daily_logs storage growth** — ~1 KB × DAU × active days ≈ 1 GB/day at
   1M DAU. Mitigations: monthly partitioning + archival of rows older than
   N months to object storage, or compress historical months into one row.
3. **Write throughput** — ~10M upserts/day at 1M DAU (~120/s avg, ~500/s
   peak) is comfortable for a medium Postgres instance; beyond that, raise
   the debounce interval (one config constant) or shard by user range.

## Deployment

- Vercel project `daily-deen-companion`, connected to GitHub `main` — every
  push auto-deploys (Lovable sync unaffected; it uses the same repo).
- Env vars (production + preview): `VITE_SUPABASE_URL`,
  `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`,
  `NITRO_PRESET=vercel` (forces the nitro Vercel preset; Lovable's sandbox
  still builds with its own Cloudflare preset — the wrapper only uses
  Cloudflare as a *default*, so the two targets coexist).
- Page caching rules live in `nitro.config.ts`; the DB index/column
  migration is `supabase/migrations/20260727110000_sync_scale.sql`.
