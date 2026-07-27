import { gregorianToHijri, hijriMonthName, isWhiteDay } from "./hijri";
import { translate, type Lang } from "./i18n";
import { surahByNumber } from "./quran-data";
import { guidanceFor } from "./guidance";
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

export function tasksForDate(d: Date, lang: Lang = "en", profile?: Profile): TaskDef[] {
  const t = (key: string, params?: Record<string, string | number>) =>
    translate(lang, key, params);

  const core: TaskDef[] = [
    { id: "adhkar_morning", label: t("task.adhkar_morning"), arabic: "أذكار الصباح", category: "adhkar", guidanceKey: "adhkar_morning" },
    { id: "adhkar_evening", label: t("task.adhkar_evening"), arabic: "أذكار المساء", category: "adhkar", guidanceKey: "adhkar_evening" },
    { id: "adhkar_sleep", label: t("task.adhkar_sleep"), arabic: "أذكار النوم", category: "adhkar", guidanceKey: "adhkar_sleep" },
    { id: "istighfar", label: t("task.istighfar"), arabic: "أستغفر الله", category: "counter", target: 100, guidanceKey: "istighfar" },
    { id: "salawat", label: t("task.salawat"), category: "counter", target: 10, guidanceKey: "salawat" },
    { id: "charity", label: t("task.charity"), arabic: "صدقة", category: "deed" },
    { id: "reflection", label: t("task.reflection"), arabic: "تدبر اليوم", category: "deed" },
  ];

  // Practice preset / user selection: null or undefined = all core tasks.
  const enabled = profile?.enabledTasks;
  const list = enabled == null ? [...core] : core.filter((task) => enabled.includes(task.id));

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
      guidanceKey: guidanceFor(`surah_${goal.surah}`) ? `surah_${goal.surah}` : "surah_generic",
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
