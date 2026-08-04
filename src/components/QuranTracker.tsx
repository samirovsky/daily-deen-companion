import { useEffect, useMemo, useState } from "react";
import type { DailyLog, LogUpdate, Profile } from "@/lib/storage";
import { loadAllLogs } from "@/lib/storage";
import { QURAN_TOTALS, type QuranUnit } from "@/lib/quran-data";
import { dailyTarget, fractionOf, quranTotals } from "@/lib/quran-progress";
import { useI18n } from "@/lib/i18n";
import { loadReaderPosition, type ReaderPosition } from "@/lib/reader-progress";
import { surahByNumber } from "@/lib/quran-data";
import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";

interface Props {
  log: DailyLog;
  profile: Profile;
  onChange: (next: LogUpdate) => void;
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

  // Totals come from localStorage, which the server cannot see. Computing
  // them during the first render would make the hydrated markup differ from
  // the server's and force React to regenerate the tree.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Resume-reading chip: last saved reader position (adopted after mount —
  // localStorage is invisible to the server render).
  const [resume, setResume] = useState<ReaderPosition | null>(null);
  useEffect(() => setResume(loadReaderPosition()), [log]);
  const resumeInfo = resume ? surahByNumber(resume.surah) : null;

  const totals = useMemo(() => {
    if (!mounted) return { monthUnits: 0, lifetimeUnits: 0, khatms: 0, currentUnits: 0, pct: 0 };
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    return quranTotals(loadAllLogs(), unit, monthStart);
  }, [log, unit, mounted]);

  const target = dailyTarget(unit, profile.quranGoalDays);
  const remaining = Math.max(0, target - todayAmount);
  const unitLabel = t(`unit.${unit}`);

  const commit = (val: number) => {
    onChange((prev) => ({
      ...prev,
      quran: { ...prev.quran, amount: Math.max(0, val), unit },
    }));
  };

  return (
    <section className="space-y-3">
      {resumeInfo && resume && (
        <Link
          to="/read/$surah"
          params={{ surah: String(resume.surah) }}
          search={{ ayah: resume.ayah }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gold/10 border border-gold/25 text-xs text-gold"
        >
          <BookOpen className="size-3.5 shrink-0" aria-hidden />
          <span className="flex-1 min-w-0 truncate">
            {t("reader.continue", { name: resumeInfo.translit, ayah: resume.ayah })}
          </span>
          <span className="font-arabic" lang="ar">{resumeInfo.arabic}</span>
        </Link>
      )}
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
              aria-label={t("quran.todayCount", { u: unitLabel })}
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onBlur={() => commit(Number(amount) || 0)}
              className="w-14 h-8 text-center text-sm font-medium bg-transparent border-b border-surface focus:border-gold outline-none"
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
            <p className="text-[10px] uppercase tracking-wider text-zinc-600">
              {t("quran.thisMonth")}
            </p>
            <p className="text-sm font-serif font-medium text-ink">
              {t("quran.count", { n: totals.monthUnits, u: unitLabel })}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-parchment">
            <p className="text-[10px] uppercase tracking-wider text-zinc-600">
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
