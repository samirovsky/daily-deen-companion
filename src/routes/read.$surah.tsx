import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { loadSurahText } from "@/lib/quran-text";
import { splitBasmala, SADAQALLAH } from "@/lib/basmala";
import { surahByNumber } from "@/lib/quran-data";
import { loadProfile } from "@/lib/storage";
import { DEFAULT_RECITER, RECITERS } from "@/lib/recitation";
import {
  furthestToday,
  recordReading,
  saveReaderPosition,
} from "@/lib/reader-progress";
import { usePlayback } from "@/lib/use-playback";
import { useI18n } from "@/lib/i18n";
import { PlayButton } from "@/components/PlayButton";
import {
  DEFAULT_READER,
  FlowingSurah,
  READER_THEMES,
  readerSettings,
  readerSourceId,
  resolveReaderTheme,
  startReaderPlayback,
  type ReaderPalette,
} from "@/components/QuranReader";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/read/$surah")({
  head: ({ params }) => {
    const info = surahByNumber(Number(params.surah));
    const title = info
      ? `Surah ${info.translit} (${info.arabic}) — Daily Ihsan`
      : "Quran Reader — Daily Ihsan";
    const description = info
      ? `Read Surah ${info.translit} — ${info.ayat} ayat, in the original Arabic with follow-the-reciter audio.`
      : "Follow-the-reciter Quran reading view.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  validateSearch: (s: Record<string, unknown>) => ({
    ayah: s.ayah ? Number(s.ayah) : undefined,
  }),
  component: ReadPage,
});

// The ayah whose text is nearest the viewport's vertical center — what the
// user is currently reading. Powers resume position and reading credit.
function centerAyah(): number {
  const spans = document.querySelectorAll<HTMLSpanElement>("[data-ayah]");
  const mid = window.innerHeight / 2;
  let best = 0;
  let bestDist = Infinity;
  spans.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.height === 0) return;
    const d = Math.abs((r.top + r.bottom) / 2 - mid);
    if (d < bestDist) {
      bestDist = d;
      best = Number(el.dataset.ayah);
    }
  });
  return best;
}

function ReadPage() {
  const { surah: surahParam } = Route.useParams();
  const { ayah: targetAyah } = Route.useSearch();
  const surahNum = Number(surahParam);
  const { t, lang } = useI18n();
  const playback = usePlayback();
  // Settings live in localStorage; adopt them after mount so the hydrated
  // markup matches what the server rendered.
  const [settings, setSettings] = useState({ ...DEFAULT_READER });
  const [palette, setPalette] = useState<ReaderPalette>("parchment");
  useEffect(() => {
    const s = readerSettings();
    setSettings(s);
    setPalette(resolveReaderTheme(s.theme));
  }, []);
  const theme = READER_THEMES[palette];
  const info = surahByNumber(surahNum);
  const [ayat, setAyat] = useState<string[] | null>(null);
  const [finished, setFinished] = useState(false);
  const currentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!info) return;
    let alive = true;
    loadSurahText(surahNum)
      .then((a) => alive && setAyat(a))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [surahNum, info]);

  const split = useMemo(
    () => (ayat ? splitBasmala(surahNum, ayat) : null),
    [ayat, surahNum],
  );

  const active = playback.source === readerSourceId(surahNum) && playback.status !== "idle";
  const playing = active && playback.status === "playing";
  // Exact: per-ayah queue playback reports the sounding ayah directly
  // (0 while the basmala prelude is playing — nothing numbered highlights).
  const currentAyah = active ? (playback.ayah ?? 0) : 0;

  // Jump to the requested ayah (resume link) once the text is rendered.
  useEffect(() => {
    if (!split || !targetAyah || targetAyah <= 1) return;
    const el = document.querySelector(`[data-ayah="${targetAyah}"]`);
    if (el) el.scrollIntoView({ block: "center" });
  }, [split, targetAyah]);

  // Reading progress: on scroll settle, the center ayah is what's being read.
  // Persist resume position and credit the day's Quran progress (delta of
  // furthest-ayah — see reader-progress.ts — so nothing double-counts).
  useEffect(() => {
    if (!split || !info) return;
    setFinished(furthestToday(surahNum) >= info.ayat);
    let timer: ReturnType<typeof setTimeout> | null = null;
    const settle = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        const a = centerAyah();
        if (a >= 1) {
          saveReaderPosition(surahNum, a);
          if (recordReading(surahNum, a, info.ayat)) setFinished(true);
          else if (furthestToday(surahNum) >= info.ayat) setFinished(true);
        }
      }, 350);
    };
    window.addEventListener("scroll", settle, { passive: true });
    settle();
    return () => {
      window.removeEventListener("scroll", settle);
      if (timer) clearTimeout(timer);
    };
  }, [split, surahNum, info]);

  // During playback the estimated ayah also advances progress and position.
  useEffect(() => {
    if (!playing || !currentAyah || !info) return;
    saveReaderPosition(surahNum, currentAyah);
    if (recordReading(surahNum, currentAyah, info.ayat)) setFinished(true);
  }, [currentAyah, playing, surahNum, info]);

  // When continuous playback runs to the end of the surah, the whole surah
  // was recited — completion regardless of the estimate's rounding.
  const wasActive = useRef(false);
  useEffect(() => {
    if (active) wasActive.current = true;
    else if (wasActive.current && playback.status === "idle" && info) {
      wasActive.current = false;
      if (currentAyah >= info.ayat - 1 && currentAyah > 0) {
        if (recordReading(surahNum, info.ayat, info.ayat)) setFinished(true);
      }
    }
  }, [active, playback.status, currentAyah, surahNum, info]);

  // Keep the sounding ayah vertically centered while playing, so recited ayat
  // stay visible above and upcoming ones below. Manual scrolling is respected
  // while paused.
  useEffect(() => {
    if (!playing || !currentAyah) return;
    const el = currentRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const delta = rect.top - window.innerHeight / 2 + rect.height / 2;
    if (Math.abs(delta) < 40) return; // already centred — avoid jitter
    window.scrollTo({
      top: window.scrollY + delta,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [currentAyah, playing]);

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
        className="sticky top-0 z-10 backdrop-blur-md px-5 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] flex items-center gap-3"
        style={{ background: `${theme.bg}e6` }}
      >
        <Link to="/" aria-label={t("nav.today")} className="opacity-60 hover:opacity-100 p-2 -m-2">
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="font-arabic text-lg leading-tight font-normal" lang="ar">
            سورة {info.arabic}
          </h1>
          {lang !== "ar" && <p className="text-[11px] opacity-80">{info.translit}</p>}
        </div>
        <span className="font-arabic text-sm opacity-70" lang="ar">
          {reciterInfo.arabic}
        </span>
      </header>

      <main id="main" className="max-w-2xl mx-auto px-6 pt-8" style={{ paddingBottom: "45vh" }} lang="ar">
        {split ? (
          <div style={{ paddingTop: "12vh" }}>
            <FlowingSurah
              ayat={split.ayat}
              basmala={split.basmala}
              basmalaActive={playing && currentAyah === 0}
              currentAyah={currentAyah}
              theme={theme}
              fontSize={settings.fontSize}
              currentRef={currentRef}
            />
            {finished && (
              <p
                className="font-arabic text-center"
                dir="rtl"
                role="status"
                style={{
                  color: theme.word,
                  fontSize: settings.fontSize * 0.9,
                  marginTop: "1.4em",
                }}
              >
                {SADAQALLAH}
              </p>
            )}
          </div>
        ) : (
          <p className="text-center opacity-50 py-20" role="status" aria-live="polite">
            …
          </p>
        )}
      </main>

      <div
        className="fixed bottom-0 inset-x-0 px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-10"
        style={{ background: `linear-gradient(transparent, ${theme.bg} 55%)` }}
      >
        <div className="max-w-2xl mx-auto">
          <PlayButton
            sourceId={readerSourceId(surahNum)}
            onStart={() => startReaderPlayback(surahNum)}
            variant="bar"
            className="w-full flex items-center gap-3 p-4 rounded-2xl bg-ink text-sand shadow-lg"
          >
            <span className="flex-1 text-start text-sm font-medium">
              {active && currentAyah
                ? t("reader.ayahOf", { a: currentAyah, b: info.ayat })
                : t("guide.play")}
            </span>
            <span className="text-[10px] uppercase tracking-widest">
              {t("guide.stopHint")}
            </span>
          </PlayButton>
        </div>
      </div>
    </div>
  );
}
