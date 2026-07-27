import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DateHeader } from "@/components/DateHeader";
import { PrayerMatrix } from "@/components/PrayerMatrix";
import { QuranTracker } from "@/components/QuranTracker";
import { TasksList } from "@/components/TasksList";
import { HadithCard } from "@/components/HadithCard";
import { StreakStrip } from "@/components/StreakStrip";
import { BottomNav } from "@/components/BottomNav";
import { loadLog, loadProfile, saveLog, type DailyLog, type Profile } from "@/lib/storage";
import { dateKey, daysUntilNextRamadan, isRamadan } from "@/lib/hijri";
import { scheduleAll } from "@/lib/notifications";
import { REMOTE_SYNC_EVENT } from "@/lib/sync";
import { useI18n } from "@/lib/i18n";
import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Today — Sakina" },
      {
        name: "description",
        content:
          "Your daily Islamic dashboard: prayers, Quran, adhkar, and reflection — for every day of the year.",
      },
      { property: "og:title", content: "Today — Sakina" },
      {
        property: "og:description",
        content: "Your daily Islamic dashboard for prayers, Quran, and adhkar.",
      },
    ],
  }),
  component: TodayPage,
});

function TodayPage() {
  const { t } = useI18n();
  const [date] = useState(() => new Date());
  const [log, setLog] = useState<DailyLog>(() => loadLog(dateKey(new Date())));
  const [profile, setProfile] = useState<Profile>(() => loadProfile());

  useEffect(() => {
    setLog(loadLog(dateKey(date)));
    setProfile(loadProfile());
  }, [date]);

  // Re-read local state after a cloud pull merges rows (fresh-device restore).
  useEffect(() => {
    const refresh = () => {
      setLog(loadLog(dateKey(date)));
      setProfile(loadProfile());
    };
    window.addEventListener(REMOTE_SYNC_EVENT, refresh);
    return () => window.removeEventListener(REMOTE_SYNC_EVENT, refresh);
  }, [date]);

  useEffect(() => {
    scheduleAll(profile);
  }, [profile]);

  const update = (next: DailyLog) => {
    setLog(next);
    saveLog(next);
  };

  const ramadan = isRamadan(date);
  const untilRamadan = daysUntilNextRamadan(date);
  const needsLocation = profile.latitude == null || profile.longitude == null;

  return (
    <div className="min-h-screen bg-background text-foreground geometric-pattern pb-24">
      <DateHeader date={date} />

      <main className="max-w-md mx-auto px-6 space-y-8">
        {needsLocation && (
          <Link
            to="/settings"
            className="flex items-center gap-3 p-4 rounded-xl bg-white border border-gold/30"
          >
            <div className="size-9 rounded-full bg-gold/10 flex items-center justify-center">
              <MapPin className="size-4 text-gold" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-ink">{t("location.title")}</p>
              <p className="text-xs text-zinc-500">{t("location.subtitle")}</p>
            </div>
            <span className="text-xs text-gold font-medium">{t("location.set")}</span>
          </Link>
        )}

        <PrayerMatrix log={log} date={date} profile={profile} onChange={update} />
        <QuranTracker log={log} profile={profile} onChange={update} />
        <TasksList log={log} date={date} profile={profile} onChange={update} />
        <HadithCard date={date} />
        <StreakStrip />

        {!ramadan && untilRamadan <= 60 && (
          <div className="p-5 rounded-xl bg-gold/10 border border-gold/20 flex items-center gap-4">
            <div className="size-11 rounded-xl bg-gold/20 grid place-items-center font-serif italic font-bold text-gold text-xl">
              R
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gold">
                {t("ramadan.countdown")}
              </p>
              <p className="text-sm text-ink">
                {untilRamadan === 1
                  ? t("ramadan.until_one")
                  : t("ramadan.until", { n: untilRamadan })}
              </p>
            </div>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
