import { describe, expect, it } from "vitest";
import { ALL_TASK_IDS, CORE_TASK_IDS, tasksForDate } from "@/lib/tasks";
import { PRESETS, applyPreset } from "@/lib/presets";
import type { Profile } from "@/lib/storage";

const baseProfile: Profile = {
  calcMethod: "MuslimWorldLeague",
  madhab: "shafi",
  notificationsEnabled: false,
  quranGoalDays: 60,
};

// Fixed reference dates (local time) so the suite never depends on "today".
const SUNDAY = new Date(2026, 6, 26);
const MONDAY = new Date(2026, 6, 27);
const THURSDAY = new Date(2026, 6, 30);
const FRIDAY = new Date(2026, 6, 31);

const ids = (d: Date, p?: Profile) => tasksForDate(d, "en", p).map((t) => t.id);

describe("tasksForDate", () => {
  it("shows the core set when no selection is stored", () => {
    const list = ids(SUNDAY, baseProfile);
    for (const id of CORE_TASK_IDS) expect(list).toContain(id);
  });

  it("hides extended tasks until they are enabled", () => {
    expect(ids(SUNDAY, baseProfile)).not.toContain("tahlil");
    expect(ids(SUNDAY, { ...baseProfile, enabledTasks: ["tahlil"] })).toContain("tahlil");
  });

  it("respects an explicit empty selection", () => {
    expect(ids(SUNDAY, { ...baseProfile, enabledTasks: [] })).toEqual([]);
  });

  it("adds Surah Al-Kahf and extra salawat on Friday only", () => {
    expect(ids(FRIDAY, baseProfile)).toContain("surah_kahf");
    expect(ids(FRIDAY, baseProfile)).toContain("friday_salawat");
    expect(ids(THURSDAY, baseProfile)).not.toContain("surah_kahf");
  });

  it("adds the sunnah fast on Monday and Thursday only", () => {
    expect(ids(MONDAY, baseProfile)).toContain("sunnah_fast");
    expect(ids(THURSDAY, baseProfile)).toContain("sunnah_fast");
    expect(ids(SUNDAY, baseProfile)).not.toContain("sunnah_fast");
  });

  it("shows a daily surah goal every day", () => {
    const p = { ...baseProfile, surahGoals: [{ surah: 67, cadence: "daily" as const }] };
    expect(ids(SUNDAY, p)).toContain("surah_goal_67");
    expect(ids(FRIDAY, p)).toContain("surah_goal_67");
  });

  it("shows a weekly surah goal only on its weekday", () => {
    const p = {
      ...baseProfile,
      surahGoals: [{ surah: 2, cadence: "weekly" as const, weekday: 0 }],
    };
    expect(ids(SUNDAY, p)).toContain("surah_goal_2");
    expect(ids(MONDAY, p)).not.toContain("surah_goal_2");
  });

  it("does not duplicate Al-Kahf on Friday when a Kahf goal already exists", () => {
    const p = {
      ...baseProfile,
      surahGoals: [{ surah: 18, cadence: "weekly" as const, weekday: 5 }],
    };
    const list = ids(FRIDAY, p);
    expect(list).toContain("surah_goal_18");
    expect(list).not.toContain("surah_kahf");
  });

  it("gives every surah goal a guidance key carrying its surah number", () => {
    const p = { ...baseProfile, surahGoals: [{ surah: 36, cadence: "daily" as const }] };
    const task = tasksForDate(SUNDAY, "en", p).find((t) => t.id === "surah_goal_36");
    // Regression: a generic key here would break the whole-surah player.
    expect(task?.guidanceKey).toBe("surah_36");
  });

  it("localizes labels without touching Arabic religious text", () => {
    const en = tasksForDate(SUNDAY, "en", baseProfile).find((t) => t.id === "adhkar_morning");
    const fr = tasksForDate(SUNDAY, "fr", baseProfile).find((t) => t.id === "adhkar_morning");
    expect(en?.label).not.toBe(fr?.label);
    expect(en?.arabic).toBe(fr?.arabic);
    expect(en?.arabic).toBe("أذكار الصباح");
  });
});

describe("practice presets", () => {
  it("defines all five presets", () => {
    expect(PRESETS.map((p) => p.key).sort()).toEqual(
      ["all", "basic", "dhikr", "quran", "salat"].sort(),
    );
  });

  it("never schedules a long surah daily — Al-Baqarah is weekly at most", () => {
    for (const preset of PRESETS) {
      for (const goal of preset.surahGoals) {
        if (goal.surah === 2) expect(goal.cadence).toBe("weekly");
      }
    }
  });

  it("only references task ids the catalog knows", () => {
    for (const preset of PRESETS) {
      for (const id of preset.enabledTasks ?? []) {
        expect(ALL_TASK_IDS).toContain(id);
      }
    }
  });

  it("applying a preset replaces goals but preserves unrelated settings", () => {
    const before: Profile = {
      ...baseProfile,
      latitude: 48.85,
      longitude: 2.35,
      language: "fr",
      notificationsEnabled: true,
    };
    const after = applyPreset(before, "quran");
    expect(after.practicePreset).toBe("quran");
    expect(after.quranGoalDays).toBe(30);
    expect(after.surahGoals?.length).toBeGreaterThan(0);
    // Untouched:
    expect(after.latitude).toBe(48.85);
    expect(after.language).toBe("fr");
    expect(after.notificationsEnabled).toBe(true);
  });

  it("keeps the user's khatm goal when a preset does not set one", () => {
    const after = applyPreset({ ...baseProfile, quranGoalDays: 90 }, "dhikr");
    expect(after.quranGoalDays).toBe(90);
  });

  it("materializes visible tasks for every preset", () => {
    for (const preset of PRESETS) {
      const profile = applyPreset(baseProfile, preset.key);
      expect(tasksForDate(MONDAY, "en", profile).length).toBeGreaterThan(0);
    }
  });

  it("gives the salat preset its voluntary-prayer trackers", () => {
    const profile = applyPreset(baseProfile, "salat");
    const list = tasksForDate(MONDAY, "en", profile).map((t) => t.id);
    expect(list).toContain("nafilah");
    expect(list).toContain("adhkar_salah");
  });
});
