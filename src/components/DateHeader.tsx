import { useEffect, useMemo, useState } from "react";
import { gregorianToHijri, hijriMonthName, specialDayKey } from "@/lib/hijri";
import { useI18n } from "@/lib/i18n";
import { loadProfile, saveProfile } from "@/lib/storage";
import { applyAppearance, resolveDark } from "@/lib/themes";
import { Moon, Sun } from "lucide-react";

export function DateHeader({ date }: { date: Date }) {
  const { t, lang, locale } = useI18n();
  const hijri = useMemo(() => gregorianToHijri(date), [date]);
  const specialKey = specialDayKey(date);
  const weekday = date.toLocaleDateString(locale, { weekday: "long" });
  const gregLabel = date.toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  // Manual day/night switch. SSR renders the moon; the real state is adopted
  // after mount (profile lives in localStorage — never read it during render).
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(resolveDark(loadProfile().appearance));
  }, []);

  const toggleAppearance = () => {
    const profile = loadProfile();
    const next = resolveDark(profile.appearance) ? ("day" as const) : ("night" as const);
    const updated = { ...profile, appearance: next };
    saveProfile(updated);
    applyAppearance(next, updated.appTheme);
    setDark(next === "night");
  };

  return (
    <header className="pt-10 pb-6 px-6 max-w-md lg:max-w-4xl mx-auto">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
            {weekday}
          </p>
          <h1 className="text-2xl font-serif font-medium text-ink text-balance tracking-tight">
            {hijri.day} {hijriMonthName(hijri.month, lang)} {hijri.year} {t("ah")}
          </h1>
          <p className="text-xs text-zinc-500 tracking-wide">{gregLabel}</p>
        </div>
        <button
          onClick={toggleAppearance}
          aria-label={t(dark ? "appearance.toDay" : "appearance.toNight")}
          data-testid="appearance-toggle"
          className="size-10 rounded-full ring-1 ring-black/5 bg-surface flex items-center justify-center hover:ring-gold/40 transition-shadow"
        >
          {dark ? (
            <Sun className="size-4 text-gold" strokeWidth={1.5} />
          ) : (
            <Moon className="size-4 text-gold" strokeWidth={1.5} />
          )}
        </button>
      </div>
      {specialKey && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-gold/10 border border-gold/20 px-3 py-1">
          <span className="size-1.5 rounded-full bg-gold" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gold">
            {t(specialKey)}
          </span>
        </div>
      )}
    </header>
  );
}
