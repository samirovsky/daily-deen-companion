import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { DateHeader } from "@/components/DateHeader";
import { loadReaderPosition } from "@/lib/reader-progress";
import { PrayerMatrix } from "@/components/PrayerMatrix";
import { QuranTracker } from "@/components/QuranTracker";
import { TasksList } from "@/components/TasksList";
import { HadithCard } from "@/components/HadithCard";
import { StreakStrip } from "@/components/StreakStrip";
import { BottomNav } from "@/components/BottomNav";
import {
  defaultProfile,
  emptyLog,
  loadLog,
  loadProfile,
  saveLog,
  type DailyLog,
  type LogUpdate,
  type Profile,
} from "@/lib/storage";
import { dateKey, daysUntilNextRamadan, isRamadan } from "@/lib/hijri";
import { scheduleAll } from "@/lib/notifications";
import { REMOTE_SYNC_EVENT } from "@/lib/sync";
import { useI18n } from "@/lib/i18n";
import { FeedbackDialog } from "@/components/FeedbackDialog";
import { DONATION_URL, supportEnabled } from "@/lib/support";
import { Link } from "@tanstack/react-router";
import { Heart, MapPin, MessageSquarePlus } from "lucide-react";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { sc?: string } =>
    typeof s.sc === "string" ? { sc: s.sc } : {},
  head: () => ({
    meta: [
      { title: "Today — Daily Ihsan" },
      {
        name: "description",
        content:
          "Your daily Islamic dashboard: prayers, Quran, adhkar, and reflection — for every day of the year.",
      },
      { property: "og:title", content: "Today — Daily Ihsan" },
      {
        property: "og:description",
        content: "Your daily Islamic dashboard for prayers, Quran, and adhkar.",
      },
    ],
  }),
  component: TodayPage,
});

function TodayPage() {
  // Home-screen quick action "Continue Quran": jump to the saved position.
  const { sc } = Route.useSearch();
  const navigate = Route.useNavigate();
  useEffect(() => {
    if (sc !== "quran") return;
    const pos = loadReaderPosition();
    void navigate({
      to: "/read/$surah",
      params: { surah: String(pos?.surah ?? 1) },
      search: { ayah: pos?.ayah },
      replace: true,
    });
  }, [sc, navigate]);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const { t } = useI18n();
  const [date] = useState(() => new Date());
  // Start from the server-rendered state so hydration matches exactly; the
  // effect below swaps in the stored log and profile right after mount.
  const [log, setLog] = useState<DailyLog>(() => emptyLog(dateKey(new Date())));
  const [profile, setProfile] = useState<Profile>(() => defaultProfile());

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

  // Rapid successive taps (five prayers in a second) must not overwrite each
  // other. React's queued updater always receives the latest state, so each
  // toggle builds on the previous one even when several land before a render.
  // Persistence happens in an effect — never as a side effect inside the
  // updater, which React may invoke more than once.
  const dirty = useRef(false);
  const update = (next: LogUpdate) => {
    setLog((prev) => {
      dirty.current = true;
      return typeof next === "function" ? next(prev) : next;
    });
  };

  useEffect(() => {
    if (!dirty.current) return;
    dirty.current = false;
    saveLog(log);
  }, [log]);

  const ramadan = isRamadan(date);
  const untilRamadan = daysUntilNextRamadan(date);
  const needsLocation = profile.latitude == null || profile.longitude == null;

  return (
    <div className="min-h-screen bg-background text-foreground geometric-pattern pb-24">
      <DateHeader date={date} />

      {/* Phones: one calm column. iPad/desktop (lg+): two balanced columns —
          worship trackers on the left, the day's disciplines on the right —
          so the wider canvas is used instead of a lone narrow strip. */}
      <main id="main" className="max-w-md lg:max-w-4xl mx-auto px-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-10 space-y-8 lg:space-y-0">
        <div className="space-y-8">
          {needsLocation && (
            <Link
              to="/settings"
              className="flex items-center gap-3 p-4 rounded-xl bg-surface border border-gold/30"
            >
              <div className="size-9 rounded-full bg-gold/10 flex items-center justify-center">
                <MapPin className="size-4 text-gold" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-ink">{t("location.title")}</p>
                <p className="text-xs text-zinc-500">{t("location.subtitle")}</p>
              </div>
              <span className="text-xs text-gold-deep font-semibold">{t("location.set")}</span>
            </Link>
          )}

          <PrayerMatrix log={log} date={date} profile={profile} onChange={update} />
          <QuranTracker log={log} profile={profile} onChange={update} />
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
        </div>

        <div className="space-y-8">
          <TasksList log={log} date={date} profile={profile} onChange={update} />
          <HadithCard date={date} />

          {/* Unobtrusive feedback entry point at the end of the day's list. */}
          <div className="flex items-center justify-center gap-6 py-3">
            <button
              onClick={() => setFeedbackOpen(true)}
              className="flex items-center gap-1.5 text-[11px] text-zinc-400 hover:text-gold transition-colors"
            >
              <MessageSquarePlus className="size-3.5" />
              {t("feedback.cta")}
            </button>
            {supportEnabled() && (
              <a
                href={DONATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[11px] text-zinc-400 hover:text-gold transition-colors"
              >
                <Heart className="size-3.5" />
                {t("support.cta")}
              </a>
            )}
          </div>
        </div>
      </main>

      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
      <BottomNav />
    </div>
  );
}
