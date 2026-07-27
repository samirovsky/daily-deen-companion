// Browser notification scheduling for prayer times + daily adhkar reminders.
// Uses in-page setTimeout scheduling (best-effort while tab is open).
import { getPrayerTimes, formatTime, prayerLabel, type CalcMethodKey } from "./prayer-times";
import type { Profile } from "./storage";

const scheduled: number[] = [];

export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const res = await Notification.requestPermission();
  return res === "granted";
}

export function canNotify(): boolean {
  return (
    typeof window !== "undefined" &&
    "Notification" in window &&
    Notification.permission === "granted"
  );
}

function notify(title: string, body: string) {
  if (!canNotify()) return;
  try {
    new Notification(title, { body, icon: "/favicon.ico", tag: title });
  } catch {}
}

export function clearScheduled() {
  scheduled.forEach((id) => clearTimeout(id));
  scheduled.length = 0;
}

export function scheduleAll(profile: Profile) {
  if (typeof window === "undefined") return;
  clearScheduled();
  if (!profile.notificationsEnabled || !canNotify()) return;

  const now = new Date();

  // Schedule today's prayer times
  if (profile.latitude != null && profile.longitude != null) {
    const times = getPrayerTimes(
      now,
      profile.latitude,
      profile.longitude,
      profile.calcMethod as CalcMethodKey,
      profile.madhab,
    );
    (["fajr", "dhuhr", "asr", "maghrib", "isha"] as const).forEach((k) => {
      const t = times[k] as Date;
      const delay = t.getTime() - now.getTime();
      if (delay > 0 && delay < 24 * 3600 * 1000) {
        const id = window.setTimeout(() => {
          notify(`${prayerLabel(k)} time`, `It is ${formatTime(t)} — time for ${prayerLabel(k)}.`);
        }, delay);
        scheduled.push(id);
      }
    });
  }

  // Daily adhkar reminders: morning 7am, evening 5pm, sleep 10pm
  scheduleDaily(7, 0, () => notify("Morning Adhkar", "Begin your day with morning remembrance."));
  scheduleDaily(17, 0, () => notify("Evening Adhkar", "Time for evening remembrance."));
  scheduleDaily(22, 0, () => notify("Sleep Adhkar", "Recite the adhkar before sleep."));
}

function scheduleDaily(hour: number, minute: number, cb: () => void) {
  const now = new Date();
  const target = new Date();
  target.setHours(hour, minute, 0, 0);
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
  const delay = target.getTime() - now.getTime();
  if (delay < 24 * 3600 * 1000) {
    const id = window.setTimeout(cb, delay);
    scheduled.push(id);
  }
}
