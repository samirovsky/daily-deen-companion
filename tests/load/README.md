# Load tests

Two scripts, run **manually only** — never in CI, never automatically.

They are deliberately small. The point is to measure the two real paths under
concurrency and confirm the thresholds, not to generate large bills or hammer
a production service.

## Install k6

```bash
brew install k6
```

## A. Page path (CDN)

Hits the Vercel edge cache across five routes.

```bash
k6 run tests/load/cdn.js
```

Defaults: 20 virtual users, 30 seconds → roughly 600 requests, a few MB of
transfer. Thresholds: p95 < 500 ms, error rate < 1 %, cache-hit rate > 90 %.

Override bounds explicitly if you need to, and update this file if you do:

```bash
k6 run -e VUS=50 -e DURATION=1m tests/load/cdn.js
```

**Cost of a default run:** a few MB of Vercel bandwidth. No function
invocations while the cache is warm, because cached pages are served at the
edge.

## B. Write path (Supabase)

Models the app's real write pattern — one *batched* upsert per sync interval,
not one write per interaction.

Create a synthetic account first (sign up in the app with a throwaway
address), then:

```bash
k6 run -e SB_EMAIL=you+loadtest@example.com -e SB_PASSWORD=... tests/load/write-path.js
```

Defaults: 5 virtual users, 30 seconds, one batch every 4 s → roughly 35
batched upserts (~105 rows). The script deletes every row it created in
teardown, and only ever writes dates in a fixed year-2020 window so it can
never collide with real logs.

**Never run this against an account with real data.**

**Cost of a default run:** ~100 row upserts and a few hundred KB — well inside
the Supabase free tier.

## Reading the results

Record what you measure in `docs/SCALING.md`. State the numbers you actually
observed and the concurrency you actually used. A load test bounded at 20
virtual users demonstrates behaviour at 20 virtual users — it is evidence
about latency and cache behaviour under concurrency, not proof of a
population-scale capacity claim.
