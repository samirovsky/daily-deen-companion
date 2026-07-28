import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { loadSurahText } from "@/lib/quran-text";
import { surahByNumber } from "@/lib/quran-data";
import { loadProfile } from "@/lib/storage";
import { DEFAULT_RECITER, RECITERS } from "@/lib/recitation";
import { usePlayback } from "@/lib/use-playback";
import { useI18n } from "@/lib/i18n";
import { PlayButton } from "@/components/PlayButton";
import {
  DEFAULT_READER,
  READER_THEMES,
  readerSettings,
  readerSourceId,
  startReaderPlayback,
} from "@/components/QuranReader";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/read/$surah")({
  head: () => ({
    meta: [
      { title: "Quran Reader — Sakina" },
      { name: "description", content: "Follow-the-reciter Quran reading view." },
    ],
  }),
  component: ReadPage,
});

function ReadPage() {
  const { surah: surahParam } = Route.useParams();
  const surahNum = Number(surahParam);
  const { t, lang } = useI18n();
  const playback = usePlayback();
  // Settings come from localStorage — adopt them after hydration so the
  // server-rendered default theme is reliably replaced client-side.
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_READER }));
  useEffect(() => {
    setSettings(readerSettings());
  }, []);
  const theme = READER_THEMES[settings.theme];
  const info = surahByNumber(surahNum);
  const [ayat, setAyat] = useState<string[] | null>(null);
  const ayahRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!info) return;
    let alive = true;
    loadSurahText(surahNum).then((a) => alive && setAyat(a)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [surahNum, info]);

  const active = playback.source === readerSourceId(surahNum) && playback.status !== "idle";
  const currentAyah = active ? playback.ayah ?? 0 : 0;
  const playing = active && playback.status === "playing";

  // Keep the sounding ayah vertically centered while playing — recited ayat
  // remain visible (dimmed) above, upcoming ayat below. Manual scrolling is
  // respected while paused.
  useEffect(() => {
    if (!playing || !currentAyah) return;
    if ((currentAyah - 1) % Math.max(1, settings.scrollStep) !== 0 && currentAyah !== 1) return;
    const el = ayahRefs.current[currentAyah - 1];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    window.scrollTo({
      top: window.scrollY + rect.top - window.innerHeight / 2 + rect.height / 2,
      behavior: "smooth",
    });
  }, [currentAyah, playing, settings.scrollStep]);

  if (!info) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Link to="/" className="text-sm text-zinc-500">
          ← {t("nav.today")}
        </Link>
      </div>
    );
  }

  const reciterInfo =
    RECITERS.find((r) => r.key === (loadProfile().reciter ?? DEFAULT_RECITER)) ?? RECITERS[0];

  return (
    <div className="min-h-screen" style={{ background: theme.bg, color: theme.text }}>
      <header
        className="sticky top-0 z-10 backdrop-blur-md px-5 py-3 flex items-center gap-3"
        style={{ background: `${theme.bg}e6` }}
      >
        <Link to="/" aria-label={t("nav.today")} className="opacity-60 hover:opacity-100">
          <ArrowLeft className="size-4 rtl:rotate-180" />
        </Link>
        <div className="flex-1 min-w-0">
          <p className="font-arabic text-lg leading-tight">سورة {info.arabic}</p>
          {lang !== "ar" && <p className="text-[11px] opacity-60">{info.translit}</p>}
        </div>
        <span className="font-arabic text-sm opacity-70">{reciterInfo.arabic}</span>
      </header>

      <main className="max-w-2xl mx-auto px-6 pt-8" style={{ paddingBottom: "45vh" }}>
        {surahNum !== 9 && surahNum !== 1 && (
          <p className="font-arabic text-center mb-8 opacity-80" style={{ fontSize: settings.fontSize * 0.85 }}>
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </p>
        )}
        {ayat ? (
          <div className="space-y-1" style={{ paddingTop: "20vh" }}>
            {ayat.map((text, i) => {
              const n = i + 1;
              const isCurrent = active && currentAyah === n;
              const isPast = active && currentAyah > n;
              return (
                <div
                  key={n}
                  ref={(el) => {
                    ayahRefs.current[i] = el;
                  }}
                  className="font-arabic rtl text-right rounded-xl px-4 py-2"
                  style={{
                    fontSize: settings.fontSize,
                    lineHeight: 1.9,
                    background: isCurrent ? theme.highlight : undefined,
                    color: isPast ? theme.dim : theme.text,
                    transition: "background 0.5s, color 0.5s",
                  }}
                >
                  {isCurrent ? (
                    <ReaderAyahWords text={text} wordColor={theme.word} />
                  ) : (
                    text
                  )}{" "}
                  <span style={{ color: theme.word, opacity: 0.75, fontSize: settings.fontSize * 0.7 }}>
                    ﴿{n}﴾
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-center opacity-50 py-20">…</p>
        )}
      </main>

      <div className="fixed bottom-0 inset-x-0 px-6 pb-6 pt-10" style={{ background: `linear-gradient(transparent, ${theme.bg} 55%)` }}>
        <div className="max-w-2xl mx-auto">
          <PlayButton
            sourceId={readerSourceId(surahNum)}
            onStart={() => startReaderPlayback(surahNum, info.ayat)}
            variant="bar"
            className="w-full flex items-center gap-3 p-4 rounded-2xl bg-ink text-sand shadow-lg"
          >
            <span className="flex-1 text-start text-sm font-medium">
              {active && currentAyah
                ? t("reader.ayahOf", { a: currentAyah, b: info.ayat })
                : t("guide.play")}
            </span>
            <span className="text-[10px] uppercase tracking-widest opacity-60">
              {t("guide.stopHint")}
            </span>
          </PlayButton>
        </div>
      </div>
    </div>
  );
}

// Local wrapper so the route file stays self-contained for the word glide.
import { getAudioProgress } from "@/lib/recitation";
import { useMemo } from "react";

function ReaderAyahWords({ text, wordColor }: { text: string; wordColor: string }) {
  const words = useMemo(() => text.split(/\s+/), [text]);
  const [idx, setIdx] = useState(-1);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const p = getAudioProgress();
      if (p && p.duration > 0) {
        setIdx(Math.min(words.length - 1, Math.floor((p.time / p.duration) * words.length)));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [words.length]);
  return (
    <>
      {words.map((w, i) => (
        <span key={i} style={i <= idx ? { color: wordColor } : undefined} className="transition-colors duration-300">
          {w}{" "}
        </span>
      ))}
    </>
  );
}
