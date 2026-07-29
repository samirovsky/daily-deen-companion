// Load test B — the data path (Supabase writes).
//
// Models the app's real write pattern from docs/SCALING.md: a signed-in user
// produces roughly 5-10 BATCHED upserts per day, not one per interaction.
// Each iteration here sends one batched upsert of a few days' logs, exactly
// as src/lib/sync.ts does.
//
// Requires a synthetic test account. Provide its credentials at run time:
//   k6 run -e SB_EMAIL=... -e SB_PASSWORD=... tests/load/write-path.js
// The script deletes the rows it created in teardown.
//
// Bounded on purpose: 5 virtual users for 30 seconds is ~150 upserts and a
// few hundred KB. Never point this at a real user's account.
import http from "k6/http";
import { check, sleep } from "k6";

const SUPABASE_URL = __ENV.SB_URL || "https://spenwwhfmqncyiiekwoi.supabase.co";
const ANON_KEY = __ENV.SB_ANON_KEY || "sb_publishable_0PP8GbijRuYbNgEp7ruWJQ_lqeSutoN";
const EMAIL = __ENV.SB_EMAIL;
const PASSWORD = __ENV.SB_PASSWORD;

export const options = {
  scenarios: {
    writes: {
      executor: "constant-vus",
      vus: Number(__ENV.VUS || 5),
      duration: __ENV.DURATION || "30s",
    },
  },
  thresholds: {
    // Measured on the batched upserts themselves. The one-time sign-in per VU
    // is excluded: it is setup cost, not the steady-state write path.
    "http_req_duration{op:upsert}": ["p(95)<1000"],
    http_req_failed: ["rate<0.01"],
  },
};

function signIn() {
  if (!EMAIL || !PASSWORD) {
    throw new Error("Set SB_EMAIL and SB_PASSWORD to a synthetic test account.");
  }
  const res = http.post(
    `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
    JSON.stringify({ email: EMAIL, password: PASSWORD }),
    { headers: { "Content-Type": "application/json", apikey: ANON_KEY } },
  );
  const body = res.json();
  if (!body || !body.access_token) throw new Error(`sign-in failed: ${res.status} ${res.body}`);
  return { token: body.access_token, userId: body.user.id };
}

export function setup() {
  return signIn();
}

function dayLog(userId, offset) {
  const d = new Date(2020, 0, 1 + offset); // fixed past window, never real data
  const date = d.toISOString().slice(0, 10);
  return {
    user_id: userId,
    log_date: date,
    data: {
      date,
      prayers: {
        fajr: { farz: true, sunnah: true },
        dhuhr: { farz: true, sunnah: false },
        asr: { farz: true, sunnah: false },
        maghrib: { farz: true, sunnah: true },
        isha: { farz: true, sunnah: false },
        duha: false,
        witr: true,
        tahajjud: false,
        taraweeh: false,
      },
      tasks: { adhkar_morning: true, adhkar_evening: true },
      counters: { istighfar: 100 },
      quran: { pagesRead: 0, amount: 1, unit: "juz" },
    },
  };
}

export default function (auth) {
  // One batched upsert of three days — the same shape sync.ts sends.
  const rows = [0, 1, 2].map((i) => dayLog(auth.userId, (__VU * 10 + __ITER + i) % 300));
  const res = http.post(
    `${SUPABASE_URL}/rest/v1/daily_logs?on_conflict=user_id,log_date`,
    JSON.stringify(rows),
    {
      headers: {
        "Content-Type": "application/json",
        apikey: ANON_KEY,
        Authorization: `Bearer ${auth.token}`,
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      tags: { op: "upsert" },
    },
  );
  check(res, { "upsert accepted": (r) => r.status === 201 || r.status === 204 });
  // One batch per 4 s mirrors the client's debounce interval.
  sleep(4);
}

export function teardown(auth) {
  const res = http.del(`${SUPABASE_URL}/rest/v1/daily_logs?user_id=eq.${auth.userId}`, null, {
    headers: {
      apikey: ANON_KEY,
      Authorization: `Bearer ${auth.token}`,
      Prefer: "return=minimal",
    },
  });
  console.log(`teardown: removed synthetic rows (status ${res.status})`);
}
