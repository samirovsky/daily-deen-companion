// App-defined practice profiles. Applying one overwrites the goal-related
// profile fields (enabledTasks, surahGoals, quranGoalDays) — never location,
// calculation, language, or notification settings.
import type { PracticePreset, Profile, SurahGoal } from "./storage";

export interface PresetDef {
  key: PracticePreset;
  // Core task ids from tasksForDate() that stay visible daily.
  enabledTasks: string[] | null; // null = all
  surahGoals: SurahGoal[];
  quranGoalDays?: number; // undefined = keep the user's current goal
}

const KAHF_FRIDAY: SurahGoal = { surah: 18, cadence: "weekly", weekday: 5 };
const MULK_DAILY: SurahGoal = { surah: 67, cadence: "daily" };

export const PRESETS: PresetDef[] = [
  {
    key: "basic",
    enabledTasks: ["adhkar_morning", "adhkar_evening"],
    surahGoals: [],
  },
  {
    key: "quran",
    enabledTasks: ["adhkar_morning", "adhkar_evening", "reflection"],
    surahGoals: [KAHF_FRIDAY, MULK_DAILY],
    quranGoalDays: 30,
  },
  {
    key: "dhikr",
    enabledTasks: ["adhkar_morning", "adhkar_evening", "adhkar_sleep", "istighfar", "salawat"],
    surahGoals: [],
  },
  {
    key: "salat",
    enabledTasks: ["adhkar_morning", "adhkar_evening", "reflection"],
    surahGoals: [],
  },
  {
    key: "all",
    enabledTasks: null,
    surahGoals: [KAHF_FRIDAY, MULK_DAILY],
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
