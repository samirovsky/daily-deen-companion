import { guidanceFor, type QuranRef } from "@/lib/guidance";
import { useI18n } from "@/lib/i18n";
import { loadProfile } from "@/lib/storage";
import { DEFAULT_RECITER, RECITERS, playAyahRange, playSurah, speak } from "@/lib/recitation";
import { surahByNumber } from "@/lib/quran-data";
import { Play, Volume2 } from "lucide-react";

// Quranic text plays an official recitation (user's chosen reciter);
// everything else uses speech synthesis with a male voice preferred.
function playArabic(text: string, quran?: QuranRef) {
  if (quran) {
    const reciter = loadProfile().reciter ?? DEFAULT_RECITER;
    playAyahRange(reciter, quran.surah, quran.ayah, quran.ayahEnd);
  } else {
    speak(text, "ar-SA");
  }
}

function SpeakButtons({
  arabic,
  main,
  quran,
}: {
  arabic: string;
  main?: string;
  quran?: QuranRef;
}) {
  const { t, lang, locale } = useI18n();
  return (
    <span className="inline-flex gap-1 shrink-0">
      <button
        onClick={() => playArabic(arabic, quran)}
        aria-label={quran ? t("guide.play") : t("guide.listenAr")}
        title={quran ? t("guide.play") : t("guide.listenAr")}
        className="size-7 rounded-full bg-gold/10 text-gold hover:bg-gold/20 flex items-center justify-center"
      >
        <Volume2 className="size-3.5" />
      </button>
      {lang !== "ar" && main && (
        <button
          onClick={() => speak(main, locale)}
          aria-label={t("guide.listen")}
          title={t("guide.listen")}
          className="size-7 rounded-full bg-zinc-100 text-zinc-500 hover:text-ink flex items-center justify-center text-[9px] font-bold"
        >
          {lang.toUpperCase()}
        </button>
      )}
    </span>
  );
}

export function GuidancePanel({ guidanceKey }: { guidanceKey: string }) {
  const { t, lang } = useI18n();
  const guidance = guidanceFor(guidanceKey);
  if (!guidance) return null;

  // Surah-goal guidance panels (key "surah_<n>") get a whole-surah
  // recitation player using the user's chosen reciter.
  const surahMatch = /^surah_(\d+)$/.exec(guidanceKey);
  const surahInfo = surahMatch ? surahByNumber(Number(surahMatch[1])) : undefined;
  const reciterKey = loadProfile().reciter ?? DEFAULT_RECITER;
  const reciterInfo = RECITERS.find((r) => r.key === reciterKey) ?? RECITERS[0];

  return (
    <div className="border-t border-black/5 px-4 py-4 space-y-4 bg-parchment/50 rounded-b-[14px]">
      {surahInfo && (
        <button
          onClick={() => playSurah(reciterKey, surahInfo.n)}
          className="w-full flex items-center gap-3 p-3 rounded-lg bg-ink text-sand"
        >
          <span className="size-8 rounded-full bg-gold/20 flex items-center justify-center shrink-0">
            <Play className="size-3.5 text-gold" />
          </span>
          <span className="flex-1 text-start text-sm font-medium">{t("guide.play")}</span>
          <span className="font-arabic text-sm opacity-80">{reciterInfo.arabic}</span>
        </button>
      )}
      {guidance.why.length > 0 && (
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-[0.18em] text-gold font-bold">
            {t("guide.why")}
          </p>
          {guidance.why.map((ev, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-arabic text-base leading-loose text-ink rtl text-right flex-1">
                  {ev.arabic}
                </p>
                <SpeakButtons
                  arabic={ev.arabic}
                  main={lang === "fr" ? ev.fr : ev.en}
                  quran={ev.quran}
                />
              </div>
              {lang !== "ar" && (
                <p className="text-xs text-zinc-600 italic leading-relaxed">
                  "{lang === "fr" ? ev.fr : ev.en}"
                </p>
              )}
              <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                {ev.ref}
              </p>
            </div>
          ))}
        </div>
      )}

      {guidance.items.length > 0 && (
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-[0.18em] text-gold font-bold">
            {t("guide.how")}
          </p>
          {guidance.items.map((item, i) => (
            <div key={i} className="space-y-1.5 pb-3 border-b border-black/5 last:border-0 last:pb-0">
              <div className="flex items-start justify-between gap-2">
                <p className="font-arabic text-lg leading-loose text-ink rtl text-right flex-1">
                  {item.arabic}
                  {item.repeat && (
                    <span className="inline-block mx-2 px-1.5 py-0.5 rounded bg-gold/15 text-gold text-[10px] font-sans font-bold align-middle">
                      ×{item.repeat}
                    </span>
                  )}
                </p>
                <SpeakButtons
                  arabic={item.arabic}
                  main={lang === "fr" ? item.fr : item.en}
                  quran={item.quran}
                />
              </div>
              {lang !== "ar" && (
                <>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">{item.translit}</p>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {lang === "fr" ? item.fr : item.en}
                  </p>
                </>
              )}
              {item.ref && (
                <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                  {item.ref}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
