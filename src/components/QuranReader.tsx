import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { loadSurahText } from "@/lib/quran-text";
import { surahByNumber } from "@/lib/quran-data";
import { loadProfile } from "@/lib/storage";
import {
  DEFAULT_RECITER,
  RECITERS,
  getAudioProgress,
  playAyahRange,
} from "@/lib/recitation";
import { usePlayback } from "@/lib/use-playback";
import { useI18n } from "@/lib/i18n";
import { PlayButton } from "@/components/PlayButton";
import { BookOpen } from "lucide-react";

export interface ReaderSettings {
  theme: "parchment" | "night" | "sepia";
  fontSize: number;
  stripLines: number;
  scrollStep: number;
}

export const DEFAULT_READER: ReaderSettings = {
  theme: "parchment",
  fontSize: 28,
  stripLines: 4,
  scrollStep: 1,
};

export function readerSettings(): ReaderSettings {
  return { ...DEFAULT_READER, ...(loadProfile().readerSettings ?? {}) };
}

// Curated reader color schemes, kept close to the app's design language.
export const READER_THEMES: Record<
  ReaderSettings["theme"],
  { bg: string; text: string; dim: string; highlight: string; word: string }
> = {
  parchment: {
    bg: "#faf7f0",
    text: "#2b2b26",
    dim: "rgba(43,43,38,0.38)",
    highlight: "rgba(164,119,50,0.12)",
    word: "#a47732",
  },
  night: {
    bg: "#12141a",
    text: "#e8e4d8",
    dim: "rgba(232,228,216,0.35)",
    highlight: "rgba(212,175,113,0.14)",
    word: "#d4af71",
  },
  sepia: {
    bg: "#f4ead8",
    text: "#4a3b2a",
    dim: "rgba(74,59,42,0.38)",
    highlight: "rgba(140,94,42,0.14)",
    word: "#8c5e2a",
  },
};

export function readerSourceId(surah: number): string {
  return `reader:${surah}`;
}

export function startReaderPlayback(surah: number, ayatCount: number, fromAyah = 1) {
  const reciter = loadProfile().reciter ?? DEFAULT_RECITER;
  playAyahRange(reciter, surah, fromAyah, ayatCount, readerSourceId(surah));
}

// Word glide: no word timestamps exist for these reciters, so the highlight
// sweeps linearly across the ayah's words over the ayah audio's duration.
// Ayah-level accuracy is exact (queue position); this is a pleasant
// approximation inside the ayah.
function AyahWords({ text, active, wordColor }: { text: string; active: boolean; wordColor: string }) {
  const words = useMemo(() => text.split(/\s+/), [text]);
  const [idx, setIdx] = useState(-1);

  useEffect(() => {
    if (!active) {
      setIdx(-1);
      return;
    }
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
  }, [active, words.length]);

  return (
    <>
      {words.map((w, i) => (
        <span
          key={i}
          style={active && i <= idx ? { color: wordColor } : undefined}
          className="transition-colors duration-300"
        >
          {w}{" "}
        </span>
      ))}
    </>
  );
}

const AYAH_MARK = (n: number) => `﴿${n}﴾`;

// Compact strip: at most `stripLines` lines visible, current ayah kept
// centered with smooth scrolling as recitation advances.
export function QuranReaderStrip({ surah }: { surah: number }) {
  const { t } = useI18n();
  const playback = usePlayback();
  // Adopt localStorage settings post-hydration (SSR renders the default).
  const [settings, setSettings] = useState<ReaderSettings>({ ...DEFAULT_READER });
  useEffect(() => {
    setSettings(readerSettings());
  }, []);
  const theme = READER_THEMES[settings.theme];
  const info = surahByNumber(surah);
  const [ayat, setAyat] = useState<string[] | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let alive = true;
    loadSurahText(surah).then((a) => alive && setAyat(a)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [surah]);

  const active = playback.source === readerSourceId(surah) && playback.status !== "idle";
  const currentAyah = active ? playback.ayah ?? 0 : 0;

  useEffect(() => {
    const el = currentRef.current;
    const box = containerRef.current;
    if (!el || !box || !currentAyah) return;
    if ((currentAyah - 1) % Math.max(1, settings.scrollStep) !== 0 && currentAyah !== 1) return;
    box.scrollTo({
      top: el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2,
      behavior: "smooth",
    });
  }, [currentAyah, settings.scrollStep]);

  if (!info) return null;
  const lineHeightEm = 2.1;

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        className="rounded-lg overflow-y-hidden px-4 py-3"
        style={{
          background: theme.bg,
          maxHeight: `calc(${settings.stripLines * lineHeightEm}em + 1.5rem)`,
          fontSize: "1.15rem",
        }}
      >
        {ayat ? (
          <p
            className="font-arabic rtl text-right"
            style={{ color: theme.text, lineHeight: `${lineHeightEm}em` }}
          >
            {ayat.map((text, i) => {
              const n = i + 1;
              const isCurrent = active && currentAyah === n;
              const isPast = active && currentAyah > n;
              return (
                <span
                  key={n}
                  ref={isCurrent ? currentRef : undefined}
                  style={{
                    background: isCurrent ? theme.highlight : undefined,
                    color: isPast ? theme.dim : undefined,
                    borderRadius: 6,
                    transition: "background 0.4s, color 0.4s",
                  }}
                >
                  {isCurrent ? (
                    <AyahWords text={text} active wordColor={theme.word} />
                  ) : (
                    <>{text} </>
                  )}
                  <span style={{ color: theme.word, opacity: 0.75 }}>{AYAH_MARK(n)} </span>
                </span>
              );
            })}
          </p>
        ) : (
          <p className="text-xs text-zinc-400 py-2">…</p>
        )}
      </div>

      <div className="flex gap-2">
        <PlayButton
          sourceId={readerSourceId(surah)}
          onStart={() => startReaderPlayback(surah, info.ayat)}
          variant="bar"
          className="flex-1 flex items-center gap-3 p-3 rounded-lg bg-ink text-sand"
        >
          <span className="flex-1 text-start text-sm font-medium">{t("guide.play")}</span>
          <span className="font-arabic text-sm opacity-80">
            {(RECITERS.find((r) => r.key === (loadProfile().reciter ?? DEFAULT_RECITER)) ?? RECITERS[0]).arabic}
          </span>
        </PlayButton>
        <Link
          to="/read/$surah"
          params={{ surah: String(surah) }}
          className="shrink-0 flex items-center gap-2 px-4 rounded-lg border border-gold/30 bg-gold/10 text-gold text-sm font-medium"
        >
          <BookOpen className="size-4" />
          {t("reader.open")}
        </Link>
      </div>
    </div>
  );
}
