import { useEffect, useMemo, useState } from "react";
import { computeStreak, isProductiveDay, loadAllLogs } from "@/lib/storage";
import { addDays, dateKey } from "@/lib/hijri";
import { useI18n } from "@/lib/i18n";
import { Flame } from "lucide-react";

export function StreakStrip() {
  const { t, locale } = useI18n();
  // Streaks are derived from localStorage; defer until after hydration so the
  // server-rendered markup matches the first client render exactly.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { streak, week } = useMemo(() => {
    const all = mounted ? loadAllLogs() : [];
    const map = new Map(all.map((l) => [l.date, l]));
    const s = computeStreak(all);
    const today = new Date();
    const w = Array.from({ length: 7 }).map((_, i) => {
      const d = addDays(today, -6 + i);
      const log = map.get(dateKey(d));
      return {
        day: d.toLocaleDateString(locale, { weekday: "narrow" }),
        done: log ? isProductiveDay(log) : false,
      };
    });
    return { streak: s, week: w };
  }, [locale, mounted]);

  return (
    <section className="card-surface p-4">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <Flame className="size-4 text-gold" />
          <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">
            {t("streak.title")}
          </p>
        </div>
        <p className="text-xs font-serif text-ink">{t("streak.count", { n: streak })}</p>
      </div>
      <div className="flex justify-between items-center gap-1">
        {week.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
            <div
              className={`h-8 w-full rounded-md transition-colors ${
                d.done ? "bg-gold" : "bg-zinc-100"
              }`}
            />
            <span className="text-[9px] text-zinc-400 font-medium">{d.day}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
