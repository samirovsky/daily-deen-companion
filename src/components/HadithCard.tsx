import { useMemo, useState } from "react";
import { dailyContent } from "@/lib/content";
import { Share2, Bookmark, BookmarkCheck } from "lucide-react";

const BM_KEY = "companion:bookmarks";

export function HadithCard({ date }: { date: Date }) {
  const content = useMemo(() => dailyContent(date), [date]);
  const [bookmarked, setBookmarked] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      const arr = JSON.parse(localStorage.getItem(BM_KEY) ?? "[]") as string[];
      return arr.includes(content.reference);
    } catch {
      return false;
    }
  });

  const share = async () => {
    const text = `"${content.translation}"\n— ${content.reference}`;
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
      <div className="relative overflow-hidden card-surface bg-white p-6 space-y-4">
        <div className="absolute top-2 right-4 opacity-[0.06] pointer-events-none">
          <span className="font-arabic text-8xl select-none">﷽</span>
        </div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-gold font-semibold">
          {content.kind === "hadith" ? "Hadith of the Day" : content.kind === "verse" ? "Ayah of the Day" : "Dua of the Day"}
        </p>
        <p className="font-arabic text-2xl leading-loose text-right text-ink rtl">
          {content.arabic}
        </p>
        <div className="w-8 h-px bg-zinc-200" />
        <p className="text-sm text-zinc-700 leading-relaxed text-pretty italic">
          "{content.translation}"
        </p>
        <div className="flex items-center justify-between pt-2">
          <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest">
            {content.reference}
          </p>
          <div className="flex gap-1">
            <button
              onClick={toggleBookmark}
              className="size-8 rounded-full hover:bg-parchment flex items-center justify-center text-zinc-500 hover:text-gold"
              aria-label="Bookmark"
            >
              {bookmarked ? <BookmarkCheck className="size-4 text-gold" /> : <Bookmark className="size-4" />}
            </button>
            <button
              onClick={share}
              className="size-8 rounded-full hover:bg-parchment flex items-center justify-center text-zinc-500 hover:text-ink"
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
