import { guidanceFor, type QuranRef } from "@/lib/guidance";
import { useI18n } from "@/lib/i18n";
import { refAr } from "@/lib/refs-ar";
import { loadProfile } from "@/lib/storage";
import { DEFAULT_RECITER, playAyahRange, playUrl, speak } from "@/lib/recitation";
import { QuranReaderStrip } from "@/components/QuranReader";
import { CharityDirectory } from "@/components/CharityDirectory";
import { PlayButton } from "@/components/PlayButton";

// Audio policy: Arabic religious text is NEVER synthesized. Quranic text
// plays the user's chosen reciter; adhkar/hadith play verified native
// Hisn al-Muslim recordings; texts with neither get no Arabic button.
// Speech synthesis is only used for EN/FR translation lines.
function SpeakButtons({
  main,
  quran,
  audioUrl,
  controlId,
}: {
  main?: string;
  quran?: QuranRef;
  audioUrl?: string;
  // Unique per control (guidance key + section + index) so the playing state
  // belongs to exactly one button, even when two entries cite one recording.
  controlId: string;
}) {
  const { t, lang, locale } = useI18n();

  let sourceId: string | null = null;
  let start: (() => void) | null = null;
  if (quran) {
    sourceId = controlId;
    start = () => {
      const reciter = loadProfile().reciter ?? DEFAULT_RECITER;
      playAyahRange(reciter, quran.surah, quran.ayah, quran.ayahEnd, controlId);
    };
  } else if (audioUrl) {
    sourceId = controlId;
    start = () => playUrl(audioUrl, controlId);
  }

  return (
    <span className="inline-flex gap-1 shrink-0">
      {sourceId && start && <PlayButton sourceId={sourceId} onStart={start} />}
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
  // Surah-goal panels (key "surah_<n>") get the follow-the-reciter reading
  // strip for ANY surah; content falls back to the generic Quran guidance
  // when no surah-specific entry (Kahf, Mulk) exists.
  const surahMatch = /^surah_(\d+)$/.exec(guidanceKey);
  const guidance =
    guidanceFor(guidanceKey) ?? (surahMatch ? guidanceFor("surah_generic") : undefined);
  if (!guidance) return null;

  return (
    <div className="border-t border-black/5 px-4 py-4 space-y-4 bg-parchment/50 rounded-b-[14px]">
      {surahMatch && <QuranReaderStrip surah={Number(surahMatch[1])} />}

      {guidance.chapterAudioUrl && (
        <PlayButton
          sourceId={`${guidanceKey}:chapter`}
          onStart={() => playUrl(guidance.chapterAudioUrl!, `${guidanceKey}:chapter`)}
          variant="bar"
        >
          <span className="flex-1 text-start text-sm font-medium">{t("guide.playChapter")}</span>
          <span className="font-arabic text-sm opacity-80">حصن المسلم</span>
        </PlayButton>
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
                  main={lang === "fr" ? ev.fr : ev.en}
                  quran={ev.quran}
                  audioUrl={ev.audioUrl}
                  controlId={`${guidanceKey}:why:${i}`}
                />
              </div>
              {lang !== "ar" && (
                <p className="text-xs text-zinc-600 italic leading-relaxed">
                  "{lang === "fr" ? ev.fr : ev.en}"
                </p>
              )}
              <p className="font-arabic text-[11px] text-zinc-500" lang="ar" dir="rtl">
                {refAr(ev.ref)}
              </p>
              {lang !== "ar" && (
                <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                  {ev.ref}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {guidanceKey === "charity" && <CharityDirectory />}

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
                  main={lang === "fr" ? item.fr : item.en}
                  quran={item.quran}
                  audioUrl={item.audioUrl}
                  controlId={`${guidanceKey}:item:${i}`}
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
                <>
                  <p className="font-arabic text-[11px] text-zinc-500" lang="ar" dir="rtl">
                    {refAr(item.ref)}
                  </p>
                  {lang !== "ar" && (
                    <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                      {item.ref}
                    </p>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
