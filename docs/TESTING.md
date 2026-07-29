# Testing & operations

There is no QA team, so the automated suites are the safety net. Everything
below runs from the repo with npm scripts.

| Command | What it runs | When |
|---|---|---|
| `npm test` | 68 Vitest unit tests | every push (CI) + locally |
| `npm run test:e2e` | 6 Playwright journeys against a local dev server | before shipping UI changes |
| `k6 run tests/load/*.js` | bounded load tests against production | manually, rarely |
| `npx tsc --noEmit` | type-check | every push (CI) |

CI (`.github/workflows/ci.yml`) runs type-check, unit tests and a production
build on every push to `main`. Load tests and Playwright are deliberately not
in CI: load tests cost money and hit production, and the browser download is
slow.

## Unit tests (`tests/unit/`)

Pure logic, no browser:

- **completion.test.ts** — the weighted percentage ladder (fard-only = 60 %,
  +rawatib = 80 %, full voluntary practice = 100 %) and the streak rule.
- **quran-progress.test.ts** — khatm fraction math, including legacy
  pages-based logs and switching tracking units without changing earned
  khatms.
- **tasks.test.ts** — which tasks appear on which day (Friday, Monday and
  Thursday fasts, weekly surah goals on the right weekday), preset
  application, and that no preset ever schedules a long surah daily.
- **content-integrity.test.ts** — 114 surahs summing to 6236 ayat, every
  `public/quran/<n>.json` matching its metadata, all audio served over HTTPS,
  every hadith carrying a reference, and Hijri round-trip conversion.
- **i18n.test.ts** — English, French and Arabic dictionaries must have
  identical key sets. A missing translation fails the build.
- **reporting.test.ts** — crash snapshots redact emails, JWTs and API keys.

## Acceptance tests (`tests/e2e/`)

Real browser journeys: logging prayers and watching the percentage move,
applying a preset through its confirmation dialog, both notepads persisting
independently, the Quran reader rendering scripture and play switching to
pause, Arabic flipping the app to RTL, and feedback submitting without an
account.

Tests wait for `html[data-hydrated="true"]` before interacting. That attribute
is set once React has hydrated; clicking before it exists is how taps get
silently lost.

## Operations

- **Feedback** arrives from the Today screen and Settings into the `feedback`
  table.
- **Crashes and anomalies** are captured automatically (unhandled errors,
  promise rejections, React boundary errors, repeated sync failures, corrupted
  localStorage) into `error_reports`, throttled to at most 8 per session with
  duplicates suppressed.
- **Both are read at `/admin`**, which only the allowlisted admin account can
  open. Access is enforced by row-level security via `public.is_admin()`, not
  by the client: a non-admin session receives no rows no matter what the UI
  does.
- **Snapshots never contain** note or journal text, email addresses, or auth
  tokens — only counts, flags and settings shapes. `tests/unit/reporting.test.ts`
  guards the redaction.
