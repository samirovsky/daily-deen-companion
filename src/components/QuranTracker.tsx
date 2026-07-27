import { useMemo, useState } from "react";
import type { DailyLog, Profile } from "@/lib/storage";
import { loadAllLogs } from "@/lib/storage";
import { BookOpen } from "lucide-react";

interface Props {
  log: DailyLog;
  profile: Profile;
  onChange: (log: DailyLog) => void;
}

const TOTAL_PAGES = 604; // Standard Madinah mushaf

export function QuranTracker({ log, profile, onChange }: Props) {
  const [pages, setPages] = useState<string>(String(log.quran.pagesRead));

  const totals = useMemo(() => {
    const all = loadAllLogs();
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const monthPages = all
      .filter((l) => new Date(l.date) >= monthStart)
      .reduce((s, l) => s + (l.quran.pagesRead || 0), 0);
    const lifetimePages = all.reduce((s, l) => s + (l.quran.pagesRead || 0), 0);
    const khatms = Math.floor(lifetimePages / TOTAL_PAGES);
    const currentProgressPages = lifetimePages % TOTAL_PAGES;
    return { monthPages, lifetimePages, khatms, currentProgressPages };
  }, [log]);

  const dailyTarget = Math.ceil(TOTAL_PAGES / profile.quranGoalDays);
  const pct = Math.min(100, Math.round((totals.currentProgressPages / TOTAL_PAGES) * 100));
  const remaining = Math.max(0, dailyTarget - log.quran.pagesRead);

  const commit = (val: number) => {
    onChange({ ...log, quran: { ...log.quran, pagesRead: Math.max(0, val) } });
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink tracking-tight">Quran Journey</h2>
        <span className="text-xs text-zinc-500">
          Goal: Khatm in {profile.quranGoalDays} days
        </span>
      </div>
      <div className="card-surface p-5">
        <div className="flex justify-between items-end mb-4">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-gold/10 flex items-center justify-center">
              <BookOpen className="size-4 text-gold" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">Progress this khatm</p>
              <p className="text-lg font-serif font-medium text-ink">
                {totals.currentProgressPages} / {TOTAL_PAGES} pages
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-2xl font-serif text-gold">{totals.khatms}</span>
            <span className="text-[10px] uppercase tracking-tighter block opacity-60">
              Khatm{totals.khatms === 1 ? "" : "s"}
            </span>
          </div>
        </div>
        <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gold transition-[width] duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const v = Math.max(0, Number(pages) - 1);
                setPages(String(v));
                commit(v);
              }}
              className="size-8 rounded-full border border-black/10 text-ink"
            >
              −
            </button>
            <input
              type="number"
              value={pages}
              onChange={(e) => setPages(e.target.value)}
              onBlur={() => commit(Number(pages) || 0)}
              className="w-14 h-8 text-center text-sm font-medium bg-transparent border-b border-zinc-200 focus:border-gold outline-none"
            />
            <button
              onClick={() => {
                const v = Number(pages) + 1;
                setPages(String(v));
                commit(v);
              }}
              className="size-8 rounded-full bg-ink text-sand"
            >
              +
            </button>
            <span className="text-xs text-zinc-500 ml-1">pages today</span>
          </div>
          <span className="text-xs text-zinc-500 italic">
            {remaining > 0 ? `${remaining} to daily target` : "Target met ✓"}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-center">
          <div className="p-2 rounded-lg bg-parchment">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500">This month</p>
            <p className="text-sm font-serif font-medium text-ink">{totals.monthPages} pages</p>
          </div>
          <div className="p-2 rounded-lg bg-parchment">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500">Lifetime</p>
            <p className="text-sm font-serif font-medium text-ink">{totals.lifetimePages} pages</p>
          </div>
        </div>
      </div>
    </section>
  );
}
