import { gregorianToHijri, hijriMonthName, isWhiteDay } from "./hijri";
import { translate, type Lang } from "./i18n";
import { surahByNumber } from "./quran-data";
import type { Profile } from "./storage";

export interface TaskDef {
  id: string;
  label: string;
  // Original Arabic dhikr/text — always shown in Arabic, never translated.
  arabic?: string;
  category: "adhkar" | "quran" | "sunnah" | "counter" | "deed";
  target?: number;
  // Key into src/lib/guidance.ts — tasks with guidance get an expandable
  // "how & why" panel in the UI.
  guidanceKey?: string;
}

// Default-on task set (shown when enabledTasks is null/undefined).
export const CORE_TASK_IDS = [
  "adhkar_morning",
  "adhkar_evening",
  "adhkar_sleep",
  "adhkar_salah",
  "istighfar",
  "salawat",
  "charity",
  "reflection",
] as const;

// Opt-in catalog — enabled via presets or the Settings task editor.
export const EXTENDED_TASK_IDS = [
  "tahlil",
  "hawqala",
  "subhan_azim",
  "nafilah",
  "tadabbur",
] as const;

export const ALL_TASK_IDS: string[] = [...CORE_TASK_IDS, ...EXTENDED_TASK_IDS];

function buildTask(id: string, t: (k: string, p?: Record<string, string | number>) => string): TaskDef | null {
  switch (id) {
    case "adhkar_morning":
      return { id, label: t("task.adhkar_morning"), arabic: "أذكار الصباح", category: "adhkar", guidanceKey: "adhkar_morning" };
    case "adhkar_evening":
      return { id, label: t("task.adhkar_evening"), arabic: "أذكار المساء", category: "adhkar", guidanceKey: "adhkar_evening" };
    case "adhkar_sleep":
      return { id, label: t("task.adhkar_sleep"), arabic: "أذكار النوم", category: "adhkar", guidanceKey: "adhkar_sleep" };
    case "adhkar_salah":
      return { id, label: t("task.adhkar_salah"), arabic: "أذكار بعد الصلاة", category: "adhkar", guidanceKey: "adhkar_salah" };
    case "istighfar":
      return { id, label: t("task.istighfar"), arabic: "أستغفر الله", category: "counter", target: 100, guidanceKey: "istighfar" };
    case "salawat":
      return { id, label: t("task.salawat"), category: "counter", target: 10, guidanceKey: "salawat" };
    case "charity":
      return { id, label: t("task.charity"), arabic: "صدقة", category: "deed", guidanceKey: "charity" };
    case "reflection":
      return { id, label: t("task.reflection"), arabic: "تدبر اليوم", category: "deed" };
    case "tahlil":
      return { id, label: t("task.tahlil"), arabic: "لا إله إلا الله وحده لا شريك له", category: "counter", target: 100, guidanceKey: "tahlil" };
    case "hawqala":
      return { id, label: t("task.hawqala"), arabic: "لا حول ولا قوة إلا بالله", category: "counter", target: 33, guidanceKey: "hawqala" };
    case "subhan_azim":
      return { id, label: t("task.subhan_azim"), arabic: "سبحان الله وبحمده سبحان الله العظيم", category: "counter", target: 100, guidanceKey: "subhan_azim" };
    case "nafilah":
      return { id, label: t("task.nafilah"), arabic: "صلاة النافلة", category: "sunnah" };
    case "tadabbur":
      return { id, label: t("task.tadabbur"), arabic: "دفتر التدبر", category: "deed", guidanceKey: "tadabbur" };
    default:
      return null;
  }
}

export function tasksForDate(d: Date, lang: Lang = "en", profile?: Profile): TaskDef[] {
  const t = (key: string, params?: Record<string, string | number>) =>
    translate(lang, key, params);

  const enabled = profile?.enabledTasks;
  const ids = enabled == null ? [...CORE_TASK_IDS] : ALL_TASK_IDS.filter((id) => enabled.includes(id));
  const list = ids
    .map((id) => buildTask(id, t))
    .filter((task): task is TaskDef => task != null);

  const day = d.getDay(); // 0 Sun ... 5 Fri
  const h = gregorianToHijri(d);
  const surahGoals = profile?.surahGoals ?? [];

  // User-configured surah reading goals (daily, or weekly on their weekday).
  for (const goal of surahGoals) {
    if (goal.cadence === "weekly" && day !== (goal.weekday ?? 5)) continue;
    const info = surahByNumber(goal.surah);
    if (!info) continue;
    list.push({
      id: `surah_goal_${goal.surah}`,
      label: t("task.read_surah", { name: lang === "ar" ? info.arabic : info.translit }),
      arabic: `سورة ${info.arabic}`,
      category: "quran",
      // Always keep the surah number in the key — GuidancePanel needs it for
      // the whole-surah recitation player and falls back to the generic
      // guidance content when no surah-specific entry exists.
      guidanceKey: `surah_${goal.surah}`,
    });
  }

  const hasKahfGoal = surahGoals.some((g) => g.surah === 18);
  if (day === 5 && !hasKahfGoal) {
    list.push({ id: "surah_kahf", label: t("task.surah_kahf"), arabic: "سورة الكهف", category: "quran", guidanceKey: "surah_18" });
  }
  if (day === 5) {
    list.push({ id: "friday_salawat", label: t("task.friday_salawat"), category: "counter", target: 100, guidanceKey: "salawat" });
  }
  if (day === 1 || day === 4) {
    list.push({
      id: "sunnah_fast",
      label: day === 1 ? t("task.sunnah_fast_mon") : t("task.sunnah_fast_thu"),
      category: "sunnah",
    });
  }
  if (isWhiteDay(d)) {
    list.push({
      id: "white_fast",
      label: t("task.white_fast", { day: h.day, month: hijriMonthName(h.month, lang) }),
      category: "sunnah",
    });
  }
  if (h.month === 9) {
    // Ramadan
    list.push({ id: "taraweeh", label: t("task.taraweeh"), category: "sunnah" });
    list.push({ id: "iftar_dua", label: t("task.iftar_dua"), category: "adhkar" });
  }
  if (h.month === 12 && h.day <= 10) {
    list.push({ id: "dhul_hijjah_dhikr", label: t("task.dhul_hijjah_dhikr"), category: "counter", target: 100 });
  }
  return list;
}
