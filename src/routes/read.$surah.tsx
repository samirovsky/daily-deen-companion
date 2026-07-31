import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { loadSurahText } from "@/lib/quran-text";
import { surahByNumber } from "@/lib/quran-data";
import { canonical } from "@/lib/site";
import { loadProfile } from "@/lib/storage";
import { DEFAULT_RECITER, RECITERS } from "@/lib/recitation";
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
  useEstimatedAyah,
  type ReaderPalette,
} from "@/components/QuranReader";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/read/$surah")({
  head: ({ params }) => {
    const info = surahByNumber(Number(params.surah));
    const title = info
      ? `Surah ${info.translit} (${info.arabic}) — Sakina`
      : "Quran Reader — Sakina";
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
      links: [canonical(`/read/${params.surah}`)],
    };
  },
  component: ReadPage,
});

function ReadPage() {
  const { surah: surahParam } = Route.useParams();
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

  const active = playback.source === readerSourceId(surahNum) && playback.status !== "idle";
  const playing = active && playback.status === "playing";
  const currentAyah = useEstimatedAyah(ayat, playing);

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
    window.scrollTo({ top: window.scrollY + delta, behavior: "smooth" });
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
        {/* No separate basmala header: the Uthmani text already opens every
            surah (except At-Tawbah) with it as part of the first ayah. */}
        {ayat ? (
          <div style={{ paddingTop: "20vh" }}>
            <FlowingSurah
              ayat={ayat}
              currentAyah={currentAyah}
              theme={theme}
              fontSize={settings.fontSize}
              currentRef={currentRef}
            />
          </div>
        ) : (
          <p className="text-center opacity-50 py-20">…</p>
        )}
      </main>

      <div
        className="fixed bottom-0 inset-x-0 px-6 pb-6 pt-10"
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
                ? t("reader.ayahAbout", { a: currentAyah, b: info.ayat })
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
