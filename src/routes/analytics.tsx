import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { BottomNav } from "@/components/BottomNav";
import { computeStreak, isProductiveDay, loadAllLogs } from "@/lib/storage";
import { addDays, dateKey } from "@/lib/hijri";
import { useI18n } from "@/lib/i18n";
import { Flame, TrendingUp, BookOpen, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — Daily Ihsan" },
      { name: "description", content: "Your spiritual streaks, consistency, and Quran progress over time." },
      { property: "og:title", content: "Analytics — Daily Ihsan" },
      { property: "og:description", content: "Streaks, prayer consistency, and Quran progress." },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { t } = useI18n();
  const stats = useMemo(() => {
    const all = loadAllLogs();
    const map = new Map(all.map((l) => [l.date, l]));
    const streak = computeStreak(all);
    const today = new Date();

    // Last 84 days heatmap (12 weeks)
    const days = Array.from({ length: 84 }).map((_, i) => {
      const d = addDays(today, -83 + i);
      const log = map.get(dateKey(d));
      const level = log ? intensity(log) : 0;
      return { date: d, level };
    });

    // Prayer consistency last 30 days
    const last30 = Array.from({ length: 30 }).map((_, i) => addDays(today, -29 + i));
    const prayerCounts = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 } as Record<string, number>;
    let daysWithData = 0;
    last30.forEach((d) => {
      const log = map.get(dateKey(d));
      if (!log) return;
      daysWithData++;
      (["fajr", "dhuhr", "asr", "maghrib", "isha"] as const).forEach((k) => {
        if (log.prayers[k].farz) prayerCounts[k]++;
      });
    });

    const monthPages = all
      .filter((l) => new Date(l.date) >= addDays(today, -30))
      .reduce((s, l) => s + (l.quran.pagesRead || 0), 0);

    const productive = all.filter(isProductiveDay).length;

    // Longest streak ever
    const sortedKeys = all.map((l) => l.date).sort();
    let longest = 0;
    let run = 0;
    let prev: string | null = null;
    for (const k of sortedKeys) {
      const log = map.get(k)!;
      if (!isProductiveDay(log)) {
        run = 0;
        prev = k;
        continue;
      }
      if (prev && daysBetween(prev, k) === 1) run++;
      else run = 1;
      longest = Math.max(longest, run);
      prev = k;
    }

    return { streak, longest, days, prayerCounts, daysWithData, monthPages, productive };
  }, []);

  return (
    <div className="min-h-screen bg-background geometric-pattern pb-24">
      <header className="pt-[calc(2.5rem+env(safe-area-inset-top))] pb-6 px-6 max-w-md lg:max-w-4xl mx-auto">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
          {t("analytics.header")}
        </p>
        <h1 className="text-2xl font-serif font-medium text-ink mt-1">{t("analytics.title")}</h1>
      </header>

      <main id="main" className="max-w-md lg:max-w-4xl mx-auto px-6 space-y-6 lg:grid lg:grid-cols-2 lg:gap-8 lg:space-y-0 lg:items-start">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:col-span-2">
          <StatCard icon={<Flame className="size-4" />} label={t("analytics.currentStreak")} value={stats.streak} suffix={t("analytics.daysSuffix")} />
          <StatCard icon={<TrendingUp className="size-4" />} label={t("analytics.longestStreak")} value={stats.longest} suffix={t("analytics.daysSuffix")} />
          <StatCard icon={<BookOpen className="size-4" />} label={t("analytics.pages30")} value={stats.monthPages} />
          <StatCard icon={<CheckCircle2 className="size-4" />} label={t("analytics.productiveDays")} value={stats.productive} />
        </div>

        <section className="card-surface p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-semibold text-ink">{t("analytics.last12")}</h2>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-zinc-400 mr-1">{t("analytics.less")}</span>
              {[0, 1, 2, 3, 4].map((l) => (
                <span key={l} className={`size-2 rounded-sm ${levelBg(l)}`} />
              ))}
              <span className="text-[10px] text-zinc-400 ml-1">{t("analytics.more")}</span>
            </div>
          </div>
          <div className="grid grid-cols-12 gap-1">
            {stats.days.map((d, i) => (
              <div
                key={i}
                title={`${d.date.toDateString()} — level ${d.level}`}
                className={`aspect-square rounded-sm ${levelBg(d.level)}`}
              />
            ))}
          </div>
        </section>

        <section className="card-surface p-5">
          <h2 className="text-sm font-semibold text-ink mb-4">{t("analytics.prayer30")}</h2>
          <div className="space-y-3">
            {(["fajr", "dhuhr", "asr", "maghrib", "isha"] as const).map((k) => {
              const pct = stats.daysWithData ? Math.round((stats.prayerCounts[k] / stats.daysWithData) * 100) : 0;
              return (
                <div key={k}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-ink">{t(`prayers.${k}`)}</span>
                    <span className="text-zinc-500 tabular-nums">{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                    <div className="h-full bg-ink" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  suffix,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  suffix?: string;
}) {
  return (
    <div className="card-surface p-4">
      <div className="flex items-center gap-2 text-gold mb-2">{icon}</div>
      <p className="text-2xl font-serif font-medium text-ink tabular-nums">
        {value}
        {suffix && <span className="text-xs text-zinc-400 ml-1 font-sans">{suffix}</span>}
      </p>
      <p className="text-[10px] uppercase tracking-wider text-zinc-500 mt-1">{label}</p>
    </div>
  );
}

function levelBg(l: number): string {
  const map = ["bg-zinc-100", "bg-gold/20", "bg-gold/40", "bg-gold/70", "bg-gold"];
  return map[Math.min(4, Math.max(0, l))];
}

function intensity(log: import("@/lib/storage").DailyLog): number {
  const p = log.prayers;
  const farz = [p.fajr, p.dhuhr, p.asr, p.maghrib, p.isha].filter((x) => x.farz).length;
  const extras =
    (p.duha ? 1 : 0) + (p.witr ? 1 : 0) + (p.tahajjud ? 1 : 0) + (p.taraweeh ? 1 : 0);
  const tasks = Object.values(log.tasks).filter(Boolean).length;
  const raw = farz + extras * 0.5 + Math.min(3, tasks) * 0.3;
  if (raw >= 7) return 4;
  if (raw >= 5) return 3;
  if (raw >= 3) return 2;
  if (raw >= 1) return 1;
  return 0;
}

function daysBetween(a: string, b: string): number {
  return Math.round(
    (new Date(b).getTime() - new Date(a).getTime()) / 86_400_000,
  );
}
