// Reader progress: resume position, credit toward the Quran Journey tracker,
// and automatic surah-goal completion.
//
// All per-day accounting lives INSIDE the daily log (so it syncs with the
// existing log pipeline and resets naturally at midnight):
//   log.quran.readerFurthest[surah] — furthest 1-based ayah reached today
//   log.quran.readerAyat            — total ayat credited today via reading
// Credit is the delta of `furthest`, so re-reading or scrolling back never
// double-counts within a day.
import { loadLog, loadProfile, saveLog } from "./storage";

const POS_KEY = "companion:reader-pos";

export interface ReaderPosition {
  surah: number;
  ayah: number; // 1-based, the ayah nearest the viewport center when saved
  at: string; // ISO timestamp
}

export function loadReaderPosition(): ReaderPosition | null {
  try {
    const raw = localStorage.getItem(POS_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as ReaderPosition;
    return p && p.surah >= 1 && p.surah <= 114 && p.ayah >= 1 ? p : null;
  } catch {
    return null;
  }
}

export function saveReaderPosition(surah: number, ayah: number) {
  try {
    localStorage.setItem(
      POS_KEY,
      JSON.stringify({ surah, ayah, at: new Date().toISOString() } satisfies ReaderPosition),
    );
  } catch {}
}

const todayKey = () => new Date().toISOString().slice(0, 10);

/** Record that the user has read up to `ayah` of `surah` today. Returns true
 *  when this call completed the surah (crossed the last ayah). */
export function recordReading(surah: number, ayah: number, totalAyat: number): boolean {
  if (ayah < 1) return false;
  const clamped = Math.min(ayah, totalAyat);
  const log = loadLog(todayKey());
  const furthestMap = log.quran.readerFurthest ?? {};
  const prev = furthestMap[surah] ?? 0;
  if (clamped <= prev) return false;

  furthestMap[surah] = clamped;
  log.quran.readerFurthest = furthestMap;
  log.quran.readerAyat = (log.quran.readerAyat ?? 0) + (clamped - prev);

  const finished = clamped >= totalAyat && prev < totalAyat;
  if (finished) {
    // Auto-check the surah-goal task exactly as a manual tap would.
    const hasGoal = (loadProfile().surahGoals ?? []).some((g) => g.surah === surah);
    if (hasGoal) log.tasks[`surah_goal_${surah}`] = true;
    if (surah === 18) log.tasks["surah_kahf"] ||= new Date().getDay() === 5;
  }
  saveLog(log);
  return finished;
}

/** Furthest ayah read today in this surah (for completion display). */
export function furthestToday(surah: number): number {
  return loadLog(todayKey()).quran.readerFurthest?.[surah] ?? 0;
}
