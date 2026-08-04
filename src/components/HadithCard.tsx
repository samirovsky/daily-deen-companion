import { useEffect, useMemo, useState } from "react";
import { dailyContent } from "@/lib/content";
import { refAr } from "@/lib/refs-ar";
import { useI18n } from "@/lib/i18n";
import { loadProfile } from "@/lib/storage";
import { DEFAULT_RECITER, playAyahRange } from "@/lib/recitation";
import { Share2, Bookmark, BookmarkCheck } from "lucide-react";
import { PlayButton } from "@/components/PlayButton";

const BM_KEY = "companion:bookmarks";

export function HadithCard({ date }: { date: Date }) {
  const { t, lang } = useI18n();
  const content = useMemo(() => dailyContent(date), [date]);
  // Read after mount, not during render: the server has no localStorage, and
  // a differing first client render forces React to regenerate the tree.
  const [bookmarked, setBookmarked] = useState(false);
  useEffect(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(BM_KEY) ?? "[]") as string[];
      setBookmarked(arr.includes(content.reference));
    } catch {
      setBookmarked(false);
    }
  }, [content.reference]);

  // The Arabic original is always shown; the accompanying translation line
  // switches between English and French (hidden in Arabic mode, where the
  // original text speaks for itself).
  const translation =
    lang === "ar" ? null : lang === "fr" ? content.translation_fr : content.translation;

  const share = async () => {
    const text =
      lang === "ar"
        ? `${content.arabic}\n— ${content.reference}`
        : `${content.arabic}\n"${translation}"\n— ${content.reference}`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
      }
    } catch {}
  };

  const toggleBookmark = () => {
    try {
      const arr = JSON.parse(localStorage.getItem(BM_KEY) ?? "[]") as string[];
      const next = bookmarked
        ? arr.filter((r) => r !== content.reference)
        : [...arr, content.reference];
      localStorage.setItem(BM_KEY, JSON.stringify(next));
      setBookmarked(!bookmarked);
    } catch {}
  };

  return (
    <section>
      <div className="relative overflow-hidden card-surface bg-surface p-6 space-y-4">
        <div className="absolute top-2 right-4 opacity-[0.06] pointer-events-none">
          <span className="font-arabic text-8xl select-none">﷽</span>
        </div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-gold font-semibold">
          {t(`hadith.${content.kind}`)}
        </p>
        {content.narratorAr && (
          <p className="font-arabic text-sm leading-relaxed text-right text-zinc-500 rtl" lang="ar" dir="rtl">
            {content.narratorAr}
          </p>
        )}
        <p className="font-arabic text-2xl leading-loose text-right text-ink rtl" lang="ar" dir="rtl">
          {content.arabic}
        </p>
        {translation && (
          <>
            <div className="w-8 h-px bg-zinc-200" />
            <p className="text-sm text-zinc-700 leading-relaxed text-pretty italic">
              "{translation}"
            </p>
          </>
        )}
        <div className="flex items-center justify-between pt-2">
          <div>
            <p className="font-arabic text-xs text-zinc-500" lang="ar" dir="rtl">
              {refAr(content.reference)}
            </p>
            {lang !== "ar" && (
              <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-widest">
                {content.reference}
              </p>
            )}
          </div>
          <div className="flex gap-1">
            {content.quran && (
              <PlayButton
                sourceId={`ayahs:${content.quran.surah}:${content.quran.ayah}:${content.quran.ayah}`}
                onStart={() => {
                  const reciter = loadProfile().reciter ?? DEFAULT_RECITER;
                  playAyahRange(reciter, content.quran!.surah, content.quran!.ayah);
                }}
                className="size-8 rounded-full hover:bg-parchment flex items-center justify-center text-zinc-500 hover:text-gold relative before:absolute before:-inset-1.5 before:content-['']"
              />
            )}
            <button
              onClick={toggleBookmark}
              className="size-8 rounded-full hover:bg-parchment flex items-center justify-center text-zinc-500 hover:text-gold relative before:absolute before:-inset-1.5 before:content-['']"
              aria-label="Bookmark"
            >
              {bookmarked ? <BookmarkCheck className="size-4 text-gold" /> : <Bookmark className="size-4" />}
            </button>
            <button
              onClick={share}
              className="size-8 rounded-full hover:bg-parchment flex items-center justify-center text-zinc-500 hover:text-ink relative before:absolute before:-inset-1.5 before:content-['']"
              aria-label="Share"
            >
              <Share2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
