// Browser notification scheduling for prayer times + daily adhkar reminders.
// Uses in-page setTimeout scheduling (best-effort while tab is open).
import { getPrayerTimes, formatTime, type CalcMethodKey } from "./prayer-times";
import type { Profile } from "./storage";
import { translate, type Lang } from "./i18n";
import { isLang } from "./locales/registry";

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
    const n = new Notification(title, { body, icon: "/favicon.ico", tag: title });
    // Deep-link: clicking a reminder brings the app forward on Today.
    n.onclick = () => {
      window.focus();
      if (window.location.pathname !== "/") window.location.href = "/";
      n.close();
    };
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
  const lang: Lang = isLang(profile.language) ? profile.language : "en";
  const t = (key: string, params?: Record<string, string | number>) =>
    translate(lang, key, params);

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
      const time = times[k] as Date;
      const delay = time.getTime() - now.getTime();
      if (delay > 0 && delay < 24 * 3600 * 1000) {
        const name = t(`prayers.${k}`);
        const id = window.setTimeout(() => {
          notify(
            t("notif.prayerTitle", { name }),
            t("notif.prayerBody", { time: formatTime(time), name }),
          );
        }, delay);
        scheduled.push(id);
      }
    });
  }

  // Daily adhkar reminders: morning 7am, evening 5pm, sleep 10pm
  scheduleDaily(7, 0, () => notify(t("notif.morningTitle"), t("notif.morningBody")));
  scheduleDaily(17, 0, () => notify(t("notif.eveningTitle"), t("notif.eveningBody")));
  scheduleDaily(22, 0, () => notify(t("notif.sleepTitle"), t("notif.sleepBody")));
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
