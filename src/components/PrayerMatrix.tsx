import { useMemo, useState } from "react";
import type { DailyLog, LogUpdate, PrayerState } from "@/lib/storage";
import { completionPct, RAWATIB_PRAYERS } from "@/lib/storage";
import { formatTime, getPrayerTimes, nextPrayer, type CalcMethodKey } from "@/lib/prayer-times";
import type { Profile } from "@/lib/storage";
import { isRamadan } from "@/lib/hijri";
import { useI18n } from "@/lib/i18n";
import { GuidancePanel } from "@/components/GuidancePanel";
import { Check, ChevronDown } from "lucide-react";

// Confirmed rawatib rak'at per prayer (Sahih Muslim 728). Asr has none.
const RAWATIB_LABELS: Partial<Record<string, string>> = {
  fajr: "2",
  dhuhr: "4+2",
  maghrib: "2",
  isha: "2",
};

interface Props {
  log: DailyLog;
  date: Date;
  profile: Profile;
  onChange: (next: LogUpdate) => void;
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
  const [guideOpen, setGuideOpen] = useState(false);

  // Functional updates: a burst of taps must never build on a stale render.
  const toggle = (key: (typeof PRAYERS)[number], field: keyof PrayerState) => {
    onChange((prev) => ({
      ...prev,
      prayers: { ...prev.prayers, [key]: { ...prev.prayers[key], [field]: !prev.prayers[key][field] } },
    }));
  };

  const toggleExtra = (key: "duha" | "witr" | "tahajjud" | "taraweeh") => {
    onChange((prev) => ({
      ...prev,
      prayers: { ...prev.prayers, [key]: !prev.prayers[key] },
    }));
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
              <span className="text-[10px] uppercase tracking-widest opacity-90 block mb-0.5">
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
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-ink tracking-tight">
            {t("prayer.consistency")}
          </h2>
          <button
            onClick={() => setGuideOpen((o) => !o)}
            aria-expanded={guideOpen}
            className={`flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-1.5 py-1 rounded-md transition-colors ${
              guideOpen ? "bg-gold/15 text-gold" : "text-zinc-400 hover:text-gold"
            }`}
          >
            {t("guide.show")}
            <ChevronDown className={`size-3 transition-transform ${guideOpen ? "rotate-180" : ""}`} />
          </button>
        </div>
        <span className="text-xs font-medium text-gold">{t("prayer.complete", { pct })}</span>
      </div>

      {guideOpen && (
        <div className="card-surface">
          <p className="px-4 pt-3 text-xs text-zinc-600">{t("prayer.rawatibScheme")}</p>
          <GuidancePanel guidanceKey="rawatib" />
        </div>
      )}

      <div className="card-surface p-4 flex items-center gap-4">
        <div className="relative size-14 shrink-0 hidden sm:block">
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
        <div className="flex-1 grid grid-cols-[1fr_1.25fr_1fr_1fr_1fr] gap-1.5">
          {PRAYERS.map((k) => {
            const st = log.prayers[k];
            const done = st.farz;
            const rawatibLabel = RAWATIB_LABELS[k];
            const isRawatib = (RAWATIB_PRAYERS as readonly string[]).includes(k);
            return (
              <div key={k} className="flex flex-col gap-1">
                <button
                  onClick={() => toggle(k, "farz")}
                  aria-pressed={done}
                  className={`h-9 rounded-full text-[11px] font-medium transition-colors relative ${
                    done ? "bg-ink text-sand" : "border border-surface text-zinc-400 hover:text-ink"
                  }`}
                >
                  {t(`prayers.${k}`)}
                </button>
                {isRawatib ? (
                  <button
                    onClick={() => toggle(k as (typeof PRAYERS)[number], "sunnah")}
                    aria-pressed={st.sunnah}
                    title={t("prayer.rawatibHint")}
                    className={`h-6 rounded-full text-[9px] sm:text-[10px] font-semibold whitespace-nowrap leading-6 transition-colors ${
                      st.sunnah
                        ? "bg-gold/20 text-gold border border-gold/30"
                        : "border border-dashed border-surface text-zinc-400 hover:text-gold"
                    }`}
                  >
                    {t("prayer.sunnahShort")} {rawatibLabel}
                  </button>
                ) : (
                  <span className="h-6" />
                )}
              </div>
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
              aria-pressed={on}
              className={`h-14 rounded-xl text-[11px] font-medium transition-colors flex flex-col items-center justify-center gap-1 ${
                on
                  ? "bg-gold/15 text-gold border border-gold/30"
                  : "bg-surface/60 border border-black/5 text-zinc-500 hover:text-ink"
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
