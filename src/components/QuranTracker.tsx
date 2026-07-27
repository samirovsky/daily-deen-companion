import { useEffect, useMemo, useState } from "react";
import type { DailyLog, Profile } from "@/lib/storage";
import { loadAllLogs } from "@/lib/storage";
import { QURAN_TOTALS, type QuranUnit } from "@/lib/quran-data";
import { useI18n } from "@/lib/i18n";
import { BookOpen } from "lucide-react";

interface Props {
  log: DailyLog;
  profile: Profile;
  onChange: (log: DailyLog) => void;
}

// Every log normalizes to a fraction of the whole Quran, so historical
// pages-based logs (out of 604) and new juz/ayat/surah logs add up in one
// khatm total without any data migration.
function fractionOf(log: DailyLog): number {
  const q = log.quran;
  if (!q) return 0;
  if (q.amount != null && q.unit) return q.amount / QURAN_TOTALS[q.unit];
  return (q.pagesRead || 0) / QURAN_TOTALS.pages;
}

export function QuranTracker({ log, profile, onChange }: Props) {
  const { t } = useI18n();
  const unit: QuranUnit = profile.quranUnit ?? "juz";
  const total = QURAN_TOTALS[unit];

  const todayAmount =
    log.quran.unit === unit && log.quran.amount != null
      ? log.quran.amount
      : Math.round(fractionOf(log) * total);
  const [amount, setAmount] = useState<string>(String(todayAmount));

  useEffect(() => {
    setAmount(String(todayAmount));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit, log.date]);

  const totals = useMemo(() => {
    const all = loadAllLogs();
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const monthFrac = all
      .filter((l) => new Date(l.date) >= monthStart)
      .reduce((s, l) => s + fractionOf(l), 0);
    const lifetimeFrac = all.reduce((s, l) => s + fractionOf(l), 0);
    const khatms = Math.floor(lifetimeFrac);
    const currentFrac = lifetimeFrac - khatms;
    return {
      monthUnits: Math.round(monthFrac * total),
      lifetimeUnits: Math.round(lifetimeFrac * total),
      khatms,
      currentUnits: Math.round(currentFrac * total),
      pct: Math.min(100, Math.round(currentFrac * 100)),
    };
  }, [log, total]);

  const dailyTarget = Math.max(1, Math.ceil(total / profile.quranGoalDays));
  const remaining = Math.max(0, dailyTarget - todayAmount);
  const unitLabel = t(`unit.${unit}`);

  const commit = (val: number) => {
    onChange({
      ...log,
      quran: { ...log.quran, amount: Math.max(0, val), unit },
    });
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink tracking-tight">{t("quran.title")}</h2>
        <span className="text-xs text-zinc-500">
          {t("quran.goal", { n: profile.quranGoalDays })}
        </span>
      </div>
      <div className="card-surface p-5">
        <div className="flex justify-between items-end mb-4">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-gold/10 flex items-center justify-center">
              <BookOpen className="size-4 text-gold" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">{t("quran.progress")}</p>
              <p className="text-lg font-serif font-medium text-ink">
                {t("quran.of", { a: totals.currentUnits, b: total, u: unitLabel })}
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-2xl font-serif text-gold">{totals.khatms}</span>
            <span className="text-[10px] uppercase tracking-tighter block opacity-60">
              {totals.khatms === 1 ? t("quran.khatm_one") : t("quran.khatms")}
            </span>
          </div>
        </div>
        <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gold transition-[width] duration-500"
            style={{ width: `${totals.pct}%` }}
          />
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const v = Math.max(0, (Number(amount) || 0) - 1);
                setAmount(String(v));
                commit(v);
              }}
              className="size-8 rounded-full border border-black/10 text-ink"
            >
              −
            </button>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onBlur={() => commit(Number(amount) || 0)}
              className="w-14 h-8 text-center text-sm font-medium bg-transparent border-b border-zinc-200 focus:border-gold outline-none"
            />
            <button
              onClick={() => {
                const v = (Number(amount) || 0) + 1;
                setAmount(String(v));
                commit(v);
              }}
              className="size-8 rounded-full bg-ink text-sand"
            >
              +
            </button>
            <span className="text-xs text-zinc-500 ml-1">
              {t("quran.todayCount", { u: unitLabel })}
            </span>
          </div>
          <span className="text-xs text-zinc-500 italic">
            {remaining > 0 ? t("quran.toTarget", { n: remaining }) : t("quran.targetMet")}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-center">
          <div className="p-2 rounded-lg bg-parchment">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500">
              {t("quran.thisMonth")}
            </p>
            <p className="text-sm font-serif font-medium text-ink">
              {t("quran.count", { n: totals.monthUnits, u: unitLabel })}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-parchment">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500">
              {t("quran.lifetime")}
            </p>
            <p className="text-sm font-serif font-medium text-ink">
              {t("quran.count", { n: totals.lifetimeUnits, u: unitLabel })}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
