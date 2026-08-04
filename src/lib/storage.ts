// Local-first storage. Cloud sync is handled by src/lib/sync.ts, which
// registers listeners here — this module never talks to the network itself.
import { dateKey } from "./hijri";

export interface PrayerState {
  farz: boolean;
  sunnah: boolean;
}

export interface DailyLog {
  date: string;
  prayers: {
    fajr: PrayerState;
    dhuhr: PrayerState;
    asr: PrayerState;
    maghrib: PrayerState;
    isha: PrayerState;
    duha: boolean;
    witr: boolean;
    tahajjud: boolean;
    taraweeh: boolean;
  };
  tasks: Record<string, boolean>;
  counters: Record<string, number>; // e.g. istighfar: 100
  nafilahRakat?: number; // voluntary prayer rak'at today (even number)
  dayNote?: string; // "Reflect on today" notepad — distinct from `reflection` (tadabbur)
  quran: {
    pagesRead: number; // legacy unit (mushaf pages) — kept for historical logs
    amount?: number; // reading logged in `unit`
    unit?: "juz" | "ayat" | "surah";
    readerAyat?: number; // ayat credited today by actual reading in the reader
    readerFurthest?: Record<string, number>; // surah -> furthest ayah read today
  };
  reflection?: string;
  fasted?: boolean;
}

// A log update is either the next log or a function of the current one.
export type LogUpdate = DailyLog | ((prev: DailyLog) => DailyLog);

const LS_PREFIX = "companion:log:";
const LS_PROFILE = "companion:profile";

export function emptyLog(date: string): DailyLog {
  return {
    date,
    prayers: {
      fajr: { farz: false, sunnah: false },
      dhuhr: { farz: false, sunnah: false },
      asr: { farz: false, sunnah: false },
      maghrib: { farz: false, sunnah: false },
      isha: { farz: false, sunnah: false },
      duha: false,
      witr: false,
      tahajjud: false,
      taraweeh: false,
    },
    tasks: {},
    counters: {},
    quran: { pagesRead: 0 },
  };
}

// Corrupted-state signal. Emitted as an event rather than imported directly
// so this module stays network-free and free of an import cycle with
// src/lib/reporting.ts (which reads the profile from here).
export const ANOMALY_EVENT = "companion:anomaly";

function anomaly(what: string, context?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ANOMALY_EVENT, { detail: { what, context } }));
}

export function loadLog(date: string): DailyLog {
  if (typeof window === "undefined") return emptyLog(date);
  try {
    const raw = localStorage.getItem(LS_PREFIX + date);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...emptyLog(date), ...parsed, date };
    }
  } catch {
    anomaly("corrupted log JSON in localStorage", { date });
  }
  return emptyLog(date);
}

type LogSaveListener = (log: DailyLog) => void;
type ProfileSaveListener = (profile: Profile) => void;
let logSaveListener: LogSaveListener | null = null;
let profileSaveListener: ProfileSaveListener | null = null;

export function onLogSave(fn: LogSaveListener) {
  logSaveListener = fn;
}

export function onProfileSave(fn: ProfileSaveListener) {
  profileSaveListener = fn;
}

export function saveLog(log: DailyLog) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_PREFIX + log.date, JSON.stringify(log));
  logSaveListener?.(log);
}

// Persist without notifying the sync layer — used when applying rows pulled
// FROM the cloud, so they are not immediately echoed back up.
export function writeLocalLog(log: DailyLog) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_PREFIX + log.date, JSON.stringify(log));
}

export function hasLocalLog(date: string): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(LS_PREFIX + date) != null;
}

export function loadAllLogs(): DailyLog[] {
  if (typeof window === "undefined") return [];
  const logs: DailyLog[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k?.startsWith(LS_PREFIX)) {
      try {
        logs.push(JSON.parse(localStorage.getItem(k)!));
      } catch {}
    }
  }
  return logs.sort((a, b) => a.date.localeCompare(b.date));
}

export interface SurahGoal {
  surah: number; // 1-114
  cadence: "daily" | "weekly";
  weekday?: number; // 0 (Sun) - 6 (Sat), for weekly goals
}

export type PracticePreset = "basic" | "quran" | "dhikr" | "salat" | "all";

export interface Profile {
  latitude?: number;
  longitude?: number;
  city?: string;
  calcMethod: string;
  madhab: "shafi" | "hanafi";
  notificationsEnabled: boolean;
  quranGoalDays: number;
  displayName?: string;
  // Any key from the locale registry (src/lib/locales/registry.ts); kept as
  // string here so old profiles with a removed language stay loadable.
  language?: string;
  quranUnit?: "juz" | "ayat" | "surah";
  readerSettings?: {
    theme: "auto" | "parchment" | "night" | "sepia"; // auto = follow the app day/night mode
    fontSize: number; // px, 20-40
    stripLines: number; // 2-6
    scrollStep: number; // 1-3 ayat per scroll advance
  };
  surahGoals?: SurahGoal[];
  practicePreset?: PracticePreset;
  tadabburTemplate?: "blank" | "reflect" | "apply" | "gratitude";
  appTheme?: "sanctuary" | "midnight" | "olive" | "azure";
  appearance?: "day" | "night" | "auto";
  // null/undefined = the default core task set
  enabledTasks?: string[] | null;
  reciter?: "sudais" | "dossari" | "muaiqly";
}

// The profile the server renders with. Client components must start from
// this same value and adopt stored settings after mount, otherwise React
// hydration mismatches and regenerates the tree (dropping in-flight taps).
export function defaultProfile(): Profile {
  return {
    calcMethod: "MuslimWorldLeague",
    madhab: "shafi",
    notificationsEnabled: false,
    quranGoalDays: 60,
  };
}

export function loadProfile(): Profile {
  if (typeof window === "undefined") return defaultProfile();
  try {
    const raw = localStorage.getItem(LS_PROFILE);
    if (raw) return JSON.parse(raw);
  } catch {
    anomaly("corrupted profile JSON in localStorage");
  }
  return defaultProfile();
}

export function saveProfile(p: Profile) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_PROFILE, JSON.stringify(p));
  profileSaveListener?.(p);
}

export function writeLocalProfile(p: Profile) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_PROFILE, JSON.stringify(p));
}

export function hasLocalProfile(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(LS_PROFILE) != null;
}

// Streak / analytics helpers
export function computeStreak(logs: DailyLog[]): number {
  const map = new Map(logs.map((l) => [l.date, l]));
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = dateKey(d);
    const log = map.get(key);
    if (!log || !isProductiveDay(log)) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function isProductiveDay(log: DailyLog): boolean {
  const p = log.prayers;
  const farzCount = [p.fajr, p.dhuhr, p.asr, p.maghrib, p.isha].filter((x) => x.farz).length;
  return farzCount >= 3;
}

// Completion weights: the five fard dominate, but reaching 100% requires
// the voluntary practice too — rawatib sunnah and the extras/nafilah.
const PCT_FARD = 60; // five fard prayers
const PCT_RAWATIB = 20; // confirmed rawatib toggles (fajr, dhuhr, maghrib, isha)
const PCT_EXTRAS = 20; // Duha, Witr, Tahajjud, nafilah rak'at

// Prayers with confirmed sunnah rawatib (the 12 rak'at — Muslim 728).
export const RAWATIB_PRAYERS = ["fajr", "dhuhr", "maghrib", "isha"] as const;

export function completionPct(log: DailyLog): number {
  const p = log.prayers;
  const fardCount = (["fajr", "dhuhr", "asr", "maghrib", "isha"] as const).filter(
    (k) => p[k].farz,
  ).length;
  const rawatibCount = RAWATIB_PRAYERS.filter((k) => p[k].sunnah).length;
  // Any three voluntary extras complete the day: duha, witr, tahajjud, or
  // nafilah rak'at can substitute for one another. Requiring all four made
  // 100% unreachable from the salah card alone (95% ceiling bug).
  const extrasCount = Math.min(
    3,
    (p.duha ? 1 : 0) +
      (p.witr ? 1 : 0) +
      (p.tahajjud ? 1 : 0) +
      ((log.nafilahRakat ?? 0) >= 2 ? 1 : 0),
  );

  const pct =
    (fardCount / 5) * PCT_FARD +
    (rawatibCount / RAWATIB_PRAYERS.length) * PCT_RAWATIB +
    (extrasCount / 3) * PCT_EXTRAS;
  return Math.min(100, Math.round(pct));
}
