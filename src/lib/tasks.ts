import { gregorianToHijri, isWhiteDay } from "./hijri";

export interface TaskDef {
  id: string;
  label: string;
  arabic?: string;
  category: "adhkar" | "quran" | "sunnah" | "counter" | "deed";
  target?: number;
}

export const CORE_TASKS: TaskDef[] = [
  { id: "adhkar_morning", label: "Morning Adhkar", arabic: "أذكار الصباح", category: "adhkar" },
  { id: "adhkar_evening", label: "Evening Adhkar", arabic: "أذكار المساء", category: "adhkar" },
  { id: "adhkar_sleep", label: "Sleep Adhkar", arabic: "أذكار النوم", category: "adhkar" },
  { id: "istighfar", label: "Istighfar 100×", arabic: "أستغفر الله", category: "counter", target: 100 },
  { id: "salawat", label: "Salawat on the Prophet ﷺ", category: "counter", target: 10 },
  { id: "charity", label: "Charity / Good Deed", arabic: "صدقة", category: "deed" },
  { id: "reflection", label: "Reflect on today", arabic: "تدبر اليوم", category: "deed" },
];

export function tasksForDate(d: Date): TaskDef[] {
  const list = [...CORE_TASKS];
  const day = d.getDay(); // 0 Sun ... 5 Fri
  const h = gregorianToHijri(d);

  if (day === 5) {
    list.push({ id: "surah_kahf", label: "Read Surah Al-Kahf", arabic: "سورة الكهف", category: "quran" });
    list.push({ id: "friday_salawat", label: "Extra Salawat (Friday)", category: "counter", target: 100 });
  }
  if (day === 1 || day === 4) {
    list.push({
      id: "sunnah_fast",
      label: day === 1 ? "Sunnah Fast (Monday)" : "Sunnah Fast (Thursday)",
      category: "sunnah",
    });
  }
  if (isWhiteDay(d)) {
    list.push({ id: "white_fast", label: `White Day Fast (${h.day} ${h.monthName})`, category: "sunnah" });
  }
  if (h.month === 9) {
    // Ramadan
    list.push({ id: "taraweeh", label: "Taraweeh Prayer", category: "sunnah" });
    list.push({ id: "iftar_dua", label: "Iftar Dua", category: "adhkar" });
  }
  if (h.month === 12 && h.day <= 10) {
    list.push({ id: "dhul_hijjah_dhikr", label: "Extra Dhikr (Dhul Hijjah)", category: "counter", target: 100 });
  }
  return list;
}
