import { useEffect, useState } from "react";
import {
  CHARITY_REGIONS,
  charitiesFor,
  regionFromLocation,
  type CharityRegion,
} from "@/lib/charities";
import { loadProfile } from "@/lib/storage";
import { useI18n } from "@/lib/i18n";
import { ExternalLink, HandHeart } from "lucide-react";

const REGION_KEY = "companion:charityRegion";

// Suggestions, not endorsements — every tap opens the organization's own
// official site in a new tab. The app never takes the donation.
export function CharityDirectory() {
  const { t, lang } = useI18n();
  const [region, setRegion] = useState<CharityRegion>("worldwide");

  // Adopt the remembered region after mount (SSR-safe); on first use,
  // pre-select from the stored prayer location's rough region — a wrong
  // guess is one tap to fix, and no lookup service is involved.
  useEffect(() => {
    const saved = localStorage.getItem(REGION_KEY) as CharityRegion | null;
    if (saved && (CHARITY_REGIONS as string[]).includes(saved)) {
      setRegion(saved);
      return;
    }
    const p = loadProfile();
    setRegion(regionFromLocation(p.latitude, p.longitude));
  }, []);

  const pick = (r: CharityRegion) => {
    setRegion(r);
    localStorage.setItem(REGION_KEY, r);
  };

  const list = charitiesFor(region);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <HandHeart className="size-3.5 text-gold" />
        <p className="text-[10px] uppercase tracking-[0.18em] text-gold font-bold">
          {t("charity.give")}
        </p>
      </div>
      <p className="text-[11px] text-zinc-500 italic">{t("charity.disclaimer")}</p>

      <div className="flex gap-1.5 flex-wrap">
        {CHARITY_REGIONS.map((r) => (
          <button
            key={r}
            onClick={() => pick(r)}
            className={`px-2.5 h-7 rounded-full text-[11px] font-medium ${
              region === r
                ? "bg-ink text-sand"
                : "bg-surface border border-surface text-zinc-500 hover:text-ink"
            }`}
          >
            {t(`region.${r}`)}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        {list.map((c) => (
          <a
            key={c.url}
            href={c.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-2.5 rounded-lg bg-surface border border-surface hover:border-gold/40"
          >
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-medium text-ink truncate">{c.name}</span>
              <span className="block text-[11px] text-zinc-500">{c.desc[lang as keyof typeof c.desc] ?? c.desc.en}</span>
            </span>
            <ExternalLink className="size-3.5 text-zinc-400 shrink-0" />
          </a>
        ))}
      </div>
    </div>
  );
}
