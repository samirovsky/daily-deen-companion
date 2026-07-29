// Batched cloud sync engine.
//
// Write path: saveLog()/saveProfile() only touch localStorage and mark the
// date dirty here. A debounced flush upserts ALL dirty dates in a single
// batched request, so a burst of interactions (e.g. 100 tasbeeh taps)
// produces one write instead of one hundred. A keepalive flush on
// pagehide/visibilitychange protects the last interval when the tab closes.
//
// Read path: on app start / sign-in, one incremental query pulls rows whose
// updated_at is newer than the last pull cursor and merges them into
// localStorage (local state wins for dates this device already has). A fresh
// device restores the full history in one round trip.
import { supabase } from "@/integrations/supabase/client";
import {
  hasLocalLog,
  hasLocalProfile,
  loadLog,
  loadProfile,
  onLogSave,
  onProfileSave,
  writeLocalLog,
  writeLocalProfile,
  type DailyLog,
  type Profile,
} from "./storage";
import { reportAnomaly } from "./reporting";

const DEBOUNCE_MS = 4000;
const PULL_CURSOR_PREFIX = "companion:lastPull:";
export const REMOTE_SYNC_EVENT = "companion:remote-sync";

const SYNC_FAILURE_ALERT_AT = 3;
let consecutiveFailures = 0;

const dirtyDates = new Set<string>();
let profileDirty = false;
let flushTimer: number | null = null;
let initialized = false;

// Cached synchronously so the pagehide flush never has to await.
let cachedToken: string | null = null;
let cachedUserId: string | null = null;

function scheduleFlush() {
  if (typeof window === "undefined") return;
  if (flushTimer != null) window.clearTimeout(flushTimer);
  flushTimer = window.setTimeout(() => {
    flushTimer = null;
    void flush();
  }, DEBOUNCE_MS);
}

function logRows(dates: string[]) {
  return dates.map((date) => ({
    user_id: cachedUserId as string,
    log_date: date,
    data: loadLog(date) as unknown as never,
  }));
}

function profileRow() {
  const p = loadProfile();
  return {
    id: cachedUserId as string,
    latitude: p.latitude ?? null,
    longitude: p.longitude ?? null,
    city: p.city ?? null,
    calc_method: p.calcMethod,
    madhab: p.madhab,
    notifications_enabled: p.notificationsEnabled,
    quran_goal_days: p.quranGoalDays,
    display_name: p.displayName ?? null,
    language: p.language ?? null,
    quran_unit: p.quranUnit ?? null,
    surah_goals: (p.surahGoals ?? null) as unknown as never,
    practice_preset: p.practicePreset ?? null,
    reader_settings: (p.readerSettings ?? null) as never,
    tadabbur_template: p.tadabburTemplate ?? null,
    app_theme: p.appTheme ?? null,
    appearance: p.appearance ?? null,
    enabled_tasks: (p.enabledTasks ?? null) as unknown as never,
    reciter: p.reciter ?? null,
  };
}

export async function flush(): Promise<void> {
  if (!cachedUserId) return;
  const dates = [...dirtyDates];
  const pushProfile = profileDirty;
  if (!dates.length && !pushProfile) return;
  dirtyDates.clear();
  profileDirty = false;
  try {
    if (dates.length) {
      const { error } = await supabase
        .from("daily_logs")
        .upsert(logRows(dates), { onConflict: "user_id,log_date" });
      if (error) throw error;
    }
    if (pushProfile) {
      const { error } = await supabase
        .from("profiles")
        .upsert(profileRow(), { onConflict: "id" });
      if (error) throw error;
    }
    consecutiveFailures = 0;
  } catch (err) {
    // Re-mark and let the next save, online event, or pagehide retry.
    dates.forEach((d) => dirtyDates.add(d));
    if (pushProfile) profileDirty = true;
    consecutiveFailures++;
    // Repeated failures while online is a bizarre state worth reporting once.
    if (consecutiveFailures === SYNC_FAILURE_ALERT_AT && navigator.onLine) {
      reportAnomaly("sync failing repeatedly", {
        consecutiveFailures,
        pendingDates: dates.length,
        detail: err instanceof Error ? err.message : String(err),
      });
    }
  }
}

// Fire-and-forget flush that survives tab close. supabase-js cannot set
// keepalive, so this posts directly to PostgREST with the same auth.
function flushKeepalive() {
  if (!cachedUserId || !cachedToken) return;
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return;
  const headers = {
    "Content-Type": "application/json",
    apikey: key,
    Authorization: `Bearer ${cachedToken}`,
    Prefer: "resolution=merge-duplicates,return=minimal",
  };
  if (dirtyDates.size) {
    const dates = [...dirtyDates];
    dirtyDates.clear();
    void fetch(`${url}/rest/v1/daily_logs?on_conflict=user_id,log_date`, {
      method: "POST",
      headers,
      body: JSON.stringify(logRows(dates)),
      keepalive: true,
    }).catch(() => dates.forEach((d) => dirtyDates.add(d)));
  }
  if (profileDirty) {
    profileDirty = false;
    void fetch(`${url}/rest/v1/profiles?on_conflict=id`, {
      method: "POST",
      headers,
      body: JSON.stringify([profileRow()]),
      keepalive: true,
    }).catch(() => {
      profileDirty = true;
    });
  }
}

async function pull(): Promise<void> {
  if (!cachedUserId) return;
  const cursorKey = PULL_CURSOR_PREFIX + cachedUserId;
  const cursor = localStorage.getItem(cursorKey);
  let changed = false;

  let query = supabase
    .from("daily_logs")
    .select("log_date,data,updated_at")
    .order("updated_at", { ascending: true });
  if (cursor) query = query.gt("updated_at", cursor);
  const { data: rows, error } = await query;
  if (error) return;

  let maxUpdated = cursor;
  for (const row of rows ?? []) {
    if (!maxUpdated || row.updated_at > maxUpdated) maxUpdated = row.updated_at;
    // Local state wins for dates this device already has; adopt cloud rows
    // only for dates the device has never seen (fresh-device restore).
    if (!hasLocalLog(row.log_date)) {
      writeLocalLog({ ...(row.data as unknown as DailyLog), date: row.log_date });
      changed = true;
    }
  }
  if (maxUpdated && maxUpdated !== cursor) localStorage.setItem(cursorKey, maxUpdated);

  // Profile: only adopted when this device has none (fresh device).
  if (!hasLocalProfile()) {
    const { data: p } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", cachedUserId)
      .maybeSingle();
    if (p) {
      const profile: Profile = {
        latitude: p.latitude ?? undefined,
        longitude: p.longitude ?? undefined,
        city: p.city ?? undefined,
        calcMethod: p.calc_method ?? "MuslimWorldLeague",
        madhab: (p.madhab as Profile["madhab"]) ?? "shafi",
        notificationsEnabled: p.notifications_enabled ?? false,
        quranGoalDays: p.quran_goal_days ?? 60,
        displayName: p.display_name ?? undefined,
        language: (p.language as Profile["language"]) ?? undefined,
        quranUnit: (p.quran_unit as Profile["quranUnit"]) ?? undefined,
        surahGoals: (p.surah_goals as unknown as Profile["surahGoals"]) ?? undefined,
        practicePreset: (p.practice_preset as Profile["practicePreset"]) ?? undefined,
        readerSettings: (p.reader_settings as unknown as Profile["readerSettings"]) ?? undefined,
        tadabburTemplate: (p.tadabbur_template as Profile["tadabburTemplate"]) ?? undefined,
        appTheme: (p.app_theme as Profile["appTheme"]) ?? undefined,
        appearance: (p.appearance as Profile["appearance"]) ?? undefined,
        enabledTasks: (p.enabled_tasks as unknown as Profile["enabledTasks"]) ?? undefined,
        reciter: (p.reciter as Profile["reciter"]) ?? undefined,
      };
      writeLocalProfile(profile);
      changed = true;
    }
  }

  if (changed) window.dispatchEvent(new Event(REMOTE_SYNC_EVENT));
}

export function initSync(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  onLogSave((log: DailyLog) => {
    dirtyDates.add(log.date);
    scheduleFlush();
  });
  onProfileSave(() => {
    profileDirty = true;
    scheduleFlush();
  });

  void supabase.auth.getSession().then(({ data }) => {
    cachedToken = data.session?.access_token ?? null;
    cachedUserId = data.session?.user.id ?? null;
    if (cachedUserId) void pull();
  });

  supabase.auth.onAuthStateChange((event, session) => {
    cachedToken = session?.access_token ?? null;
    cachedUserId = session?.user.id ?? null;
    if (event === "SIGNED_IN" && cachedUserId) void pull();
  });

  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushKeepalive();
  });
  window.addEventListener("pagehide", flushKeepalive);
  window.addEventListener("online", () => void flush());
}
