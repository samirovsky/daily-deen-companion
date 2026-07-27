// App-defined practice profiles. Applying one overwrites the goal-related
// profile fields (enabledTasks, surahGoals, quranGoalDays) — never location,
// calculation, language, or notification settings. Presets are starting
// points: the Settings task editor and surah-goal manager customize them.
import type { PracticePreset, Profile, SurahGoal } from "./storage";
import { ALL_TASK_IDS } from "./tasks";

export interface PresetDef {
  key: PracticePreset;
  enabledTasks: string[] | null; // null = default core set
  surahGoals: SurahGoal[];
  quranGoalDays?: number; // undefined = keep the user's current goal
}

const KAHF_FRIDAY: SurahGoal = { surah: 18, cadence: "weekly", weekday: 5 };
const MULK_DAILY: SurahGoal = { surah: 67, cadence: "daily" };
// Challenging but sustainable — never daily for a long surah.
const BAQARAH_WEEKLY: SurahGoal = { surah: 2, cadence: "weekly", weekday: 0 };

export const PRESETS: PresetDef[] = [
  {
    key: "basic",
    enabledTasks: ["adhkar_morning", "adhkar_evening"],
    surahGoals: [],
  },
  {
    key: "quran",
    enabledTasks: ["adhkar_morning", "adhkar_evening", "tadabbur", "reflection"],
    surahGoals: [KAHF_FRIDAY, MULK_DAILY, BAQARAH_WEEKLY],
    quranGoalDays: 30,
  },
  {
    key: "dhikr",
    // Dhikr practice plus the always-visible Quran khatm tracker (the
    // reading goal rides the user's existing quranGoalDays).
    enabledTasks: [
      "adhkar_morning",
      "adhkar_evening",
      "adhkar_sleep",
      "adhkar_salah",
      "istighfar",
      "salawat",
      "tahlil",
      "hawqala",
      "subhan_azim",
    ],
    surahGoals: [],
  },
  {
    key: "salat",
    enabledTasks: ["adhkar_morning", "adhkar_evening", "adhkar_salah", "nafilah", "reflection"],
    surahGoals: [],
  },
  {
    key: "all",
    enabledTasks: [...ALL_TASK_IDS],
    surahGoals: [KAHF_FRIDAY, MULK_DAILY, BAQARAH_WEEKLY],
    quranGoalDays: 30,
  },
];

export function applyPreset(profile: Profile, key: PracticePreset): Profile {
  const preset = PRESETS.find((p) => p.key === key);
  if (!preset) return profile;
  return {
    ...profile,
    practicePreset: key,
    enabledTasks: preset.enabledTasks,
    surahGoals: preset.surahGoals,
    quranGoalDays: preset.quranGoalDays ?? profile.quranGoalDays,
  };
}
