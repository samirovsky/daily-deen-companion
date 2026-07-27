import { useMemo } from "react";
import type { DailyLog, PrayerState } from "@/lib/storage";
import { completionPct } from "@/lib/storage";
import { formatTime, getPrayerTimes, nextPrayer, type CalcMethodKey } from "@/lib/prayer-times";
import type { Profile } from "@/lib/storage";
import { isRamadan } from "@/lib/hijri";
import { useI18n } from "@/lib/i18n";
import { Check } from "lucide-react";

interface Props {
  log: DailyLog;
  date: Date;
  profile: Profile;
  onChange: (log: DailyLog) => void;
}

const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;

export function PrayerMatrix({ log, date, profile, onChange }: Props) {
  const { t, locale } = useI18n();
  const times = useMemo(() => {
    if (profile.latitude == null || profile.longitude == null) return null;
    return getPrayerTimes(
      date,
      profile.latitude,
      profile.longitude,
      profile.calcMethod as CalcMethodKey,
      profile.madhab,
    );
  }, [date, profile]);

  const upcoming = times ? nextPrayer(times, new Date()) : null;
  const pct = completionPct(log);
  const ramadan = isRamadan(date);

  const toggle = (key: (typeof PRAYERS)[number], field: keyof PrayerState) => {
    const p = { ...log.prayers, [key]: { ...log.prayers[key], [field]: !log.prayers[key][field] } };
    onChange({ ...log, prayers: p });
  };

  const toggleExtra = (key: "duha" | "witr" | "tahajjud" | "taraweeh") => {
    onChange({ ...log, prayers: { ...log.prayers, [key]: !log.prayers[key] } });
  };

  const formatMins = (m: number): string => {
    if (m < 60) return t("time.min", { n: m });
    return t("time.hm", { h: Math.floor(m / 60), m: m % 60 });
  };

  const circumference = 2 * Math.PI * 20;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <section className="space-y-4">
      {upcoming && (
        <div className="p-4 rounded-xl bg-ink text-sand ring-1 ring-black/5">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-[10px] uppercase tracking-widest opacity-60 block mb-0.5">
                {t("prayer.upcoming")}
              </span>
              <span className="text-lg font-serif font-medium">
                {t("prayer.in", {
                  name: t(`prayers.${String(upcoming.key)}`),
                  time: formatMins(upcoming.minutesUntil),
                })}
              </span>
            </div>
            <span className="text-sm opacity-80">{formatTime(upcoming.at, locale)}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink tracking-tight">
          {t("prayer.consistency")}
        </h2>
        <span className="text-xs font-medium text-gold">{t("prayer.complete", { pct })}</span>
      </div>

      <div className="card-surface p-4 flex items-center gap-4">
        <div className="relative size-14 shrink-0">
          <svg className="size-full -rotate-90" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" className="fill-none stroke-zinc-100" strokeWidth="4" />
            <circle
              cx="24"
              cy="24"
              r="20"
              className="fill-none stroke-ink transition-[stroke-dashoffset] duration-500"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-ink">
            {pct}%
          </div>
        </div>
        <div className="flex-1 grid grid-cols-5 gap-1.5">
          {PRAYERS.map((k) => {
            const st = log.prayers[k];
            const done = st.farz;
            return (
              <button
                key={k}
                onClick={() => toggle(k, "farz")}
                onContextMenu={(e) => {
                  e.preventDefault();
                  toggle(k, "sunnah");
                }}
                title={t("prayer.hint")}
                className={`h-9 rounded-full text-[11px] font-medium transition-colors relative ${
                  done ? "bg-ink text-sand" : "border border-zinc-200 text-zinc-400 hover:text-ink"
                }`}
              >
                {t(`prayers.${k}`)}
                {st.sunnah && (
                  <span className="absolute -top-1 -right-1 size-2 rounded-full bg-gold" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {(
          [
            { k: "duha" },
            { k: "witr" },
            { k: "tahajjud" },
            ...(ramadan ? [{ k: "taraweeh" as const }] : []),
          ] as const
        ).map(({ k }) => {
          const on = log.prayers[k];
          return (
            <button
              key={k}
              onClick={() => toggleExtra(k)}
              className={`h-14 rounded-xl text-[11px] font-medium transition-colors flex flex-col items-center justify-center gap-1 ${
                on
                  ? "bg-gold/15 text-gold border border-gold/30"
                  : "bg-white/60 border border-black/5 text-zinc-500 hover:text-ink"
              }`}
            >
              {on ? <Check className="size-3.5" /> : <span className="size-3.5 rounded-full border border-current opacity-40" />}
              {t(`prayers.${k}`)}
            </button>
          );
        })}
      </div>
    </section>
  );
}
