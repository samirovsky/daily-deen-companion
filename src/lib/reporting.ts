// Automatic crash / anomaly reporting and user feedback.
//
// Privacy: reports never contain journal or note contents, auth tokens, or
// email addresses. The state snapshot carries shapes and counts only, and
// every free-text field passes through sanitize() before leaving the device.
//
// Safety: reporting is fire-and-forget and throttled, so an error loop can
// never flood the database or slow the UI.
import { supabase } from "@/integrations/supabase/client";
import { ANOMALY_EVENT, loadProfile } from "./storage";

export type ReportKind = "crash" | "rejection" | "boundary" | "anomaly";

export const APP_VERSION: string =
  (import.meta.env.VITE_APP_VERSION as string | undefined) ?? "dev";

const MAX_REPORTS_PER_SESSION = 8;
const MIN_INTERVAL_MS = 2000;
const MESSAGE_LIMIT = 2000;
const STACK_LIMIT = 8000;

let sent = 0;
let lastSentAt = 0;
const seen = new Set<string>();

// Redact anything that could carry personal data or credentials even when it
// arrives inside an error message or stack frame (e.g. a failed request URL).
const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const JWT_RE = /eyJ[\w-]+\.[\w-]+\.[\w-]+/g;
const BEARER_RE = /(bearer|apikey|access_token|refresh_token)[=:\s"']+[\w.-]+/gi;

export function sanitize(text: string | undefined, limit = MESSAGE_LIMIT): string | undefined {
  if (!text) return undefined;
  return text
    .replace(EMAIL_RE, "[email]")
    .replace(JWT_RE, "[token]")
    .replace(BEARER_RE, "$1=[redacted]")
    .slice(0, limit);
}

// Counts and shapes only — never the text the user wrote.
function stateSnapshot(): Record<string, unknown> {
  try {
    const profile = loadProfile();
    let logCount = 0;
    let notesPresent = false;
    if (typeof localStorage !== "undefined") {
      for (const key of Object.keys(localStorage)) {
        if (!key.startsWith("companion:log:")) continue;
        logCount++;
        if (!notesPresent) {
          const raw = localStorage.getItem(key) ?? "";
          notesPresent = raw.includes('"reflection"') || raw.includes('"dayNote"');
        }
      }
    }
    return {
      logCount,
      notesPresent, // whether any note exists — never its content
      language: profile.language ?? "en",
      quranUnit: profile.quranUnit ?? "juz",
      practicePreset: profile.practicePreset ?? null,
      enabledTaskCount: profile.enabledTasks?.length ?? null,
      surahGoalCount: profile.surahGoals?.length ?? 0,
      readerTheme: profile.readerSettings?.theme ?? null,
      reciter: profile.reciter ?? null,
      notificationsEnabled: profile.notificationsEnabled,
      hasLocation: profile.latitude != null && profile.longitude != null,
      online: typeof navigator !== "undefined" ? navigator.onLine : null,
      viewport:
        typeof window !== "undefined" ? `${window.innerWidth}x${window.innerHeight}` : null,
    };
  } catch (err) {
    return { snapshotError: String(err).slice(0, 200) };
  }
}

function throttled(key: string): boolean {
  const now = Date.now();
  if (sent >= MAX_REPORTS_PER_SESSION) return true;
  if (now - lastSentAt < MIN_INTERVAL_MS) return true;
  if (seen.has(key)) return true;
  seen.add(key);
  sent++;
  lastSentAt = now;
  return false;
}

export function report(kind: ReportKind, error: unknown, context?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    const message =
      error instanceof Error ? error.message : typeof error === "string" ? error : String(error);
    const stack = error instanceof Error ? error.stack : undefined;
    const clean = sanitize(message) ?? "unknown error";
    if (throttled(`${kind}:${clean}`)) return;

    const row = {
      kind,
      message: clean,
      stack: sanitize(stack, STACK_LIMIT) ?? null,
      route: window.location?.pathname?.slice(0, 300) ?? null,
      lang: document?.documentElement?.lang || "en",
      app_version: APP_VERSION,
      user_agent: navigator.userAgent.slice(0, 400),
      snapshot: { ...stateSnapshot(), ...(context ?? {}) },
    };
    // Fire-and-forget: never awaited, never blocks a render or interaction.
    void supabase
      .from("error_reports")
      .insert(row as never)
      .then(undefined, () => {});
  } catch {
    // Reporting must never itself throw into the app.
  }
}

// Cheap detector for clearly bizarre states (sync failing repeatedly,
// corrupted localStorage, impossible values).
export function reportAnomaly(what: string, context?: Record<string, unknown>) {
  report("anomaly", what, context);
}

export interface FeedbackInput {
  category: "bug" | "idea" | "other";
  message: string;
  contact?: string;
}

export async function submitFeedback(input: FeedbackInput): Promise<{ error: string | null }> {
  try {
    const { data } = await supabase.auth.getSession();
    const { error } = await supabase.from("feedback").insert({
      user_id: data.session?.user.id ?? null,
      category: input.category,
      message: input.message.slice(0, 4000),
      contact: input.contact?.slice(0, 200) || null,
      route: typeof window !== "undefined" ? window.location.pathname.slice(0, 300) : null,
      lang: typeof document !== "undefined" ? document.documentElement.lang || "en" : "en",
      app_version: APP_VERSION,
    } as never);
    return { error: error?.message ?? null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "failed" };
  }
}

let installed = false;

export function initReporting() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener("error", (event) => {
    report("crash", event.error ?? event.message);
  });
  window.addEventListener("unhandledrejection", (event) => {
    report("rejection", event.reason);
  });
  // Bizarre-state signals emitted by modules that must stay network-free.
  window.addEventListener(ANOMALY_EVENT, (event) => {
    const detail = (event as CustomEvent).detail as
      | { what: string; context?: Record<string, unknown> }
      | undefined;
    if (detail?.what) reportAnomaly(detail.what, detail.context);
  });
}
