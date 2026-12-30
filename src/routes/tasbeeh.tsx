import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { BottomNav } from "@/components/BottomNav";
import { TASBEEH_PRESETS } from "@/lib/content";
import { loadLog, saveLog } from "@/lib/storage";
import { dateKey } from "@/lib/hijri";
import { useI18n } from "@/lib/i18n";
import { RotateCcw } from "lucide-react";

const searchSchema = z.object({ preset: z.string().optional() });

export const Route = createFileRoute("/tasbeeh")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Tasbeeh — Daily Ihsan" },
      { name: "description", content: "Digital tasbeeh counter with haptic feedback." },
      { property: "og:title", content: "Tasbeeh — Daily Ihsan" },
      { property: "og:description", content: "Digital tasbeeh counter for daily dhikr." },
    ],
  }),
  component: TasbeehPage,
});

function TasbeehPage() {
  const { t, lang } = useI18n();
  const { preset } = Route.useSearch();
  const initial = useMemo(
    () => TASBEEH_PRESETS.find((p) => p.key === preset) ?? TASBEEH_PRESETS[0],
    [preset],
  );
  const [current, setCurrent] = useState(initial);
  const [count, setCount] = useState(0);
  const [bloom, setBloom] = useState(0);

  useEffect(() => {
    setCurrent(initial);
    const log = loadLog(dateKey(new Date()));
    setCount(log.counters[initial.key] ?? 0);
  }, [initial]);

  const tick = () => {
    const next = count + 1;
    setCount(next);
    setBloom((b) => b + 1);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(next === current.target ? [50, 30, 80] : 12);
    }
    const log = loadLog(dateKey(new Date()));
    log.counters = { ...log.counters, [current.key]: next };
    if (next >= current.target) {
      log.tasks = { ...log.tasks, [current.key]: true };
    }
    saveLog(log);
  };

  const reset = () => {
    setCount(0);
    const log = loadLog(dateKey(new Date()));
    log.counters = { ...log.counters, [current.key]: 0 };
    saveLog(log);
  };

  const pct = Math.min(100, (count / current.target) * 100);

  return (
    <div className="min-h-screen bg-background geometric-pattern pb-24 flex flex-col">
      <header className="pt-[calc(2.5rem+env(safe-area-inset-top))] pb-4 px-6 max-w-md lg:max-w-xl mx-auto w-full">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
          {t("tasbeeh.header")}
        </p>
        <h1 className="text-2xl font-serif font-medium text-ink mt-1">{t("tasbeeh.title")}</h1>
      </header>

      <main id="main" className="max-w-md lg:max-w-xl mx-auto px-6 w-full flex-1 flex flex-col gap-6">
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
          {TASBEEH_PRESETS.map((p) => (
            <button
              key={p.key}
              onClick={() => {
                setCurrent(p);
                const log = loadLog(dateKey(new Date()));
                setCount(log.counters[p.key] ?? 0);
              }}
              className={`shrink-0 px-4 h-9 rounded-full text-xs font-medium transition-colors ${
                current.key === p.key
                  ? "bg-ink text-sand"
                  : "border border-surface text-zinc-500 hover:text-ink"
              }`}
            >
              {lang === "ar" ? p.arabic : p.label}
            </button>
          ))}
        </div>

        <button
          onClick={tick}
          className="relative flex-1 min-h-[380px] lg:max-h-[560px] bg-ink rounded-3xl overflow-hidden flex flex-col items-center justify-center gap-6 active:scale-[0.99] transition-transform select-none"
        >
          {/* progress ring */}
          <svg className="absolute inset-6" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="47"
              className="fill-none stroke-white/5"
              strokeWidth="1"
            />
            <circle
              cx="50"
              cy="50"
              r="47"
              className="fill-none stroke-gold transition-[stroke-dashoffset] duration-500"
              strokeWidth="1"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 47}
              strokeDashoffset={2 * Math.PI * 47 * (1 - pct / 100)}
              transform="rotate(-90 50 50)"
            />
          </svg>

          <span
            key={bloom}
            className="absolute size-40 rounded-full bg-gold/20 pointer-events-none bloom"
          />

          <p className="font-arabic text-4xl text-sand text-center leading-relaxed rtl px-6">
            {current.arabic}
          </p>
          <div className="text-center">
            <p className="text-6xl font-serif text-sand tabular-nums">{count}</p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold mt-2">
              {t("tasbeeh.of", { n: current.target })}
            </p>
          </div>
          <p className="text-[10px] uppercase tracking-widest text-white/70">
            {t("tasbeeh.tap")}
          </p>
        </button>

        <button
          onClick={reset}
          className="self-center flex items-center gap-2 text-xs text-zinc-500 hover:text-ink py-2"
        >
          <RotateCcw className="size-3.5" />
          {t("tasbeeh.reset")}
        </button>
      </main>

      <BottomNav />
    </div>
  );
}
