import { useMemo } from "react";
import { gregorianToHijri, specialDayLabel } from "@/lib/hijri";
import { Moon } from "lucide-react";

export function DateHeader({ date }: { date: Date }) {
  const hijri = useMemo(() => gregorianToHijri(date), [date]);
  const special = specialDayLabel(date);
  const weekday = date.toLocaleDateString(undefined, { weekday: "long" });
  const gregLabel = date.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <header className="pt-10 pb-6 px-6 max-w-md mx-auto">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
            {weekday}
          </p>
          <h1 className="text-2xl font-serif font-medium text-ink text-balance tracking-tight">
            {hijri.day} {hijri.monthName} {hijri.year} AH
          </h1>
          <p className="text-xs text-zinc-500 tracking-wide">{gregLabel}</p>
        </div>
        <div className="size-10 rounded-full ring-1 ring-black/5 bg-white flex items-center justify-center">
          <Moon className="size-4 text-gold" strokeWidth={1.5} />
        </div>
      </div>
      {special && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-gold/10 border border-gold/20 px-3 py-1">
          <span className="size-1.5 rounded-full bg-gold" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gold">
            {special}
          </span>
        </div>
      )}
    </header>
  );
}
