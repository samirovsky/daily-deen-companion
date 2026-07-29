import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { loadSurahText } from "@/lib/quran-text";
import { surahByNumber } from "@/lib/quran-data";
import { ayahAtProgress, ayahWeights } from "@/lib/quran-progress";
import { loadProfile } from "@/lib/storage";
import { resolveDark } from "@/lib/themes";
import {
  DEFAULT_RECITER,
  RECITERS,
  getAudioProgress,
  playSurahContinuous,
} from "@/lib/recitation";
import { usePlayback } from "@/lib/use-playback";
import { useI18n } from "@/lib/i18n";
import { PlayButton } from "@/components/PlayButton";
import { BookOpen } from "lucide-react";

export interface ReaderSettings {
  // "auto" (the default) follows the app's day/night mode: parchment by day,
  // night palette when the app is dark. Explicit choices override it.
  theme: "auto" | "parchment" | "night" | "sepia";
  fontSize: number;
  stripLines: number;
  scrollStep: number;
}

export const DEFAULT_READER: ReaderSettings = {
  theme: "auto",
  fontSize: 28,
  stripLines: 4,
  scrollStep: 1,
};

export function readerSettings(): ReaderSettings {
  return { ...DEFAULT_READER, ...(loadProfile().readerSettings ?? {}) };
}

// The palette the reader should actually use right now.
export function resolveReaderTheme(setting: ReaderSettings["theme"]): ReaderPalette {
  if (setting !== "auto") return setting;
  const profile = loadProfile();
  return resolveDark(profile.appearance) ||
    (profile.appearance == null && profile.appTheme === "midnight")
    ? "night"
    : "parchment";
}

export type ReaderPalette = "parchment" | "night" | "sepia";

// Reader-only palettes, layered on top of the app-wide theme.
export const READER_THEMES: Record<
  ReaderPalette,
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

export function startReaderPlayback(surah: number) {
  const reciter = loadProfile().reciter ?? DEFAULT_RECITER;
  playSurahContinuous(reciter, surah, readerSourceId(surah));
}

// Tracks the estimated ayah during continuous playback. The recitation is one
// gapless file, so the position is derived from playback progress weighted by
// ayah length — close enough to follow along, but an ESTIMATE, never an exact
// ayah boundary.
export function useEstimatedAyah(ayat: string[] | null, active: boolean): number {
  const cumulative = useMemo(() => (ayat ? ayahWeights(ayat) : []), [ayat]);
  const [ayah, setAyah] = useState(0);

  useEffect(() => {
    if (!active || !cumulative.length) {
      setAyah(0);
      return;
    }
    let raf = 0;
    const tick = () => {
      const p = getAudioProgress();
      if (p && p.duration > 0) setAyah(ayahAtProgress(cumulative, p.time / p.duration));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, cumulative]);

  return ayah;
}

const AYAH_MARK = (n: number) => `۝${n}`;

// Flowing scripture: ayat run on within the paragraph and wrap naturally,
// each followed by its ayah marker — never one ayah per line.
function FlowingSurah({
  ayat,
  currentAyah,
  theme,
  fontSize,
  currentRef,
}: {
  ayat: string[];
  currentAyah: number;
  theme: (typeof READER_THEMES)[ReaderPalette];
  fontSize: number;
  currentRef: React.RefObject<HTMLSpanElement | null>;
}) {
  return (
    <p
      className="font-arabic rtl text-justify"
      style={{ color: theme.text, fontSize, lineHeight: 2.2 }}
      dir="rtl"
    >
      {ayat.map((text, i) => {
        const n = i + 1;
        const isCurrent = currentAyah === n;
        const isPast = currentAyah > n;
        return (
          <span
            key={n}
            ref={isCurrent ? currentRef : undefined}
            style={{
              background: isCurrent ? theme.highlight : undefined,
              color: isPast ? theme.dim : undefined,
              borderRadius: 4,
              transition: "background 0.5s ease, color 0.5s ease",
              boxDecorationBreak: "clone",
              WebkitBoxDecorationBreak: "clone",
            }}
          >
            {text}
            <span
              style={{ color: theme.word, opacity: 0.8, fontSize: fontSize * 0.72 }}
            >
              {" "}
              {AYAH_MARK(n)}{" "}
            </span>
          </span>
        );
      })}
    </p>
  );
}

// Compact strip inside the surah-goal dropdown: a few lines of flowing text
// that follow the recitation.
export function QuranReaderStrip({ surah }: { surah: number }) {
  const { t } = useI18n();
  const playback = usePlayback();
  const [settings, setSettings] = useState<ReaderSettings>({ ...DEFAULT_READER });
  const [palette, setPalette] = useState<ReaderPalette>("parchment");
  useEffect(() => {
    const s = readerSettings();
    setSettings(s);
    setPalette(resolveReaderTheme(s.theme));
  }, []);
  const theme = READER_THEMES[palette];
  const info = surahByNumber(surah);
  const [ayat, setAyat] = useState<string[] | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let alive = true;
    loadSurahText(surah)
      .then((a) => alive && setAyat(a))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [surah]);

  const active = playback.source === readerSourceId(surah) && playback.status !== "idle";
  const currentAyah = useEstimatedAyah(ayat, active && playback.status === "playing");

  useEffect(() => {
    const el = currentRef.current;
    const box = boxRef.current;
    if (!el || !box || !currentAyah) return;
    box.scrollTo({
      top: el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2,
      behavior: "smooth",
    });
  }, [currentAyah]);

  if (!info) return null;
  const reciterInfo =
    RECITERS.find((r) => r.key === (loadProfile().reciter ?? DEFAULT_RECITER)) ?? RECITERS[0];

  return (
    <div className="space-y-2">
      <div
        ref={boxRef}
        className="rounded-lg overflow-y-auto px-4 py-3"
        style={{
          background: theme.bg,
          maxHeight: `calc(${settings.stripLines * 2.2}em + 1.5rem)`,
        }}
      >
        {ayat ? (
          <FlowingSurah
            ayat={ayat}
            currentAyah={currentAyah}
            theme={theme}
            fontSize={19}
            currentRef={currentRef}
          />
        ) : (
          <p className="text-xs text-zinc-400 py-2">…</p>
        )}
      </div>

      <div className="flex gap-2">
        <PlayButton
          sourceId={readerSourceId(surah)}
          onStart={() => startReaderPlayback(surah)}
          variant="bar"
          className="flex-1 flex items-center gap-3 p-3 rounded-lg bg-ink text-sand"
        >
          <span className="flex-1 text-start text-sm font-medium">{t("guide.play")}</span>
          <span className="font-arabic text-sm opacity-80">{reciterInfo.arabic}</span>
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

export { FlowingSurah };
