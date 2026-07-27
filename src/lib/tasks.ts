import { gregorianToHijri, hijriMonthName, isWhiteDay } from "./hijri";
import { translate, type Lang } from "./i18n";

export interface TaskDef {
  id: string;
  label: string;
  // Original Arabic dhikr/text — always shown in Arabic, never translated.
  arabic?: string;
  category: "adhkar" | "quran" | "sunnah" | "counter" | "deed";
  target?: number;
}

export function tasksForDate(d: Date, lang: Lang = "en"): TaskDef[] {
  const t = (key: string, params?: Record<string, string | number>) =>
    translate(lang, key, params);

  const list: TaskDef[] = [
    { id: "adhkar_morning", label: t("task.adhkar_morning"), arabic: "أذكار الصباح", category: "adhkar" },
    { id: "adhkar_evening", label: t("task.adhkar_evening"), arabic: "أذكار المساء", category: "adhkar" },
    { id: "adhkar_sleep", label: t("task.adhkar_sleep"), arabic: "أذكار النوم", category: "adhkar" },
    { id: "istighfar", label: t("task.istighfar"), arabic: "أستغفر الله", category: "counter", target: 100 },
    { id: "salawat", label: t("task.salawat"), category: "counter", target: 10 },
    { id: "charity", label: t("task.charity"), arabic: "صدقة", category: "deed" },
    { id: "reflection", label: t("task.reflection"), arabic: "تدبر اليوم", category: "deed" },
  ];

  const day = d.getDay(); // 0 Sun ... 5 Fri
  const h = gregorianToHijri(d);

  if (day === 5) {
    list.push({ id: "surah_kahf", label: t("task.surah_kahf"), arabic: "سورة الكهف", category: "quran" });
    list.push({ id: "friday_salawat", label: t("task.friday_salawat"), category: "counter", target: 100 });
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
