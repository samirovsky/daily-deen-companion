// Local-first storage with optional cloud sync
import { supabase } from "@/integrations/supabase/client";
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
  quran: {
    pagesRead: number;
    juz?: number;
    surah?: number;
    ayah?: number;
  };
  reflection?: string;
  fasted?: boolean;
}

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

export function loadLog(date: string): DailyLog {
  if (typeof window === "undefined") return emptyLog(date);
  try {
    const raw = localStorage.getItem(LS_PREFIX + date);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...emptyLog(date), ...parsed, date };
    }
  } catch {}
  return emptyLog(date);
}

export function saveLog(log: DailyLog) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_PREFIX + log.date, JSON.stringify(log));
  // Fire-and-forget cloud sync
  void syncLogToCloud(log);
}

async function syncLogToCloud(log: DailyLog) {
  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return;
    await supabase
      .from("daily_logs")
      .upsert(
        {
          user_id: data.session.user.id,
          log_date: log.date,
          data: log as unknown as never,
        },
        { onConflict: "user_id,log_date" },
      );
  } catch {}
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

export interface Profile {
  latitude?: number;
  longitude?: number;
  city?: string;
  calcMethod: string;
  madhab: "shafi" | "hanafi";
  notificationsEnabled: boolean;
  quranGoalDays: number;
  displayName?: string;
  language?: "en" | "fr" | "ar";
}

export function loadProfile(): Profile {
  if (typeof window === "undefined") {
    return {
      calcMethod: "MuslimWorldLeague",
      madhab: "shafi",
      notificationsEnabled: false,
      quranGoalDays: 60,
    };
  }
  try {
    const raw = localStorage.getItem(LS_PROFILE);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    calcMethod: "MuslimWorldLeague",
    madhab: "shafi",
    notificationsEnabled: false,
    quranGoalDays: 60,
  };
}

export function saveProfile(p: Profile) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_PROFILE, JSON.stringify(p));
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

export function completionPct(log: DailyLog): number {
  const p = log.prayers;
  const totalItems = 12;
  let done = 0;
  (["fajr", "dhuhr", "asr", "maghrib", "isha"] as const).forEach((k) => {
    if (p[k].farz) done += 1;
    if (p[k].sunnah) done += 0.4;
  });
  if (p.duha) done += 0.5;
  if (p.witr) done += 0.5;
  if (p.tahajjud) done += 0.5;
  done += Math.min(2, Object.values(log.tasks).filter(Boolean).length * 0.3);
  return Math.min(100, Math.round((done / totalItems) * 100));
}
