import { useRef } from "react";
import { pausePlayback, resumePlayback, stopAudio } from "@/lib/recitation";
import { usePlayback } from "@/lib/use-playback";
import { useI18n } from "@/lib/i18n";
import { Pause, Play, Volume2 } from "lucide-react";

const LONG_PRESS_MS = 600;

interface Props {
  // Stable id matching the source passed to the recitation player.
  sourceId: string;
  onStart: () => void;
  variant?: "icon" | "bar";
  // For variant="icon": the idle icon (speaker by default).
  idleIcon?: "speaker" | "play";
  className?: string;
  children?: React.ReactNode; // bar label content
}

// Shared play/pause control for every recorded clip.
// Tap: play → pause → resume. Press-and-hold on pause (~600 ms): full stop.
export function PlayButton({ sourceId, onStart, variant = "icon", idleIcon = "speaker", className, children }: Props) {
  const { t } = useI18n();
  const playback = usePlayback();
  const active = playback.source === sourceId;
  const playing = active && playback.status === "playing";
  const paused = active && playback.status === "paused";

  const holdTimer = useRef<number | null>(null);
  const held = useRef(false);

  const press = () => {
    held.current = false;
    if (!playing) return; // long-press only meaningful on the pause control
    holdTimer.current = window.setTimeout(() => {
      held.current = true;
      stopAudio();
    }, LONG_PRESS_MS);
  };

  const release = () => {
    if (holdTimer.current != null) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  const click = () => {
    if (held.current) {
      held.current = false;
      return; // the hold already stopped playback
    }
    if (playing) pausePlayback();
    else if (paused) resumePlayback();
    else onStart();
  };

  const label = playing ? t("guide.pause") : t("guide.play");
  const Icon = playing ? Pause : paused ? Play : idleIcon === "play" ? Play : Volume2;

  if (variant === "bar") {
    return (
      <button
        onClick={click}
        onPointerDown={press}
        onPointerUp={release}
        onPointerLeave={release}
        aria-label={label}
        aria-pressed={playing}
        title={playing ? t("guide.stopHint") : label}
        className={className ?? "w-full flex items-center gap-3 p-3 rounded-lg bg-ink text-sand"}
      >
        <span className="size-8 rounded-full bg-gold/20 flex items-center justify-center shrink-0">
          <Icon className="size-3.5 text-gold" />
        </span>
        {children}
      </button>
    );
  }

  return (
    <button
      onClick={click}
      onPointerDown={press}
      onPointerUp={release}
      onPointerLeave={release}
      aria-label={label}
      aria-pressed={playing}
      title={playing ? t("guide.stopHint") : label}
      className={
        className ??
        `size-7 rounded-full flex items-center justify-center transition-colors ${
          active ? "bg-gold text-white" : "bg-gold/10 text-gold hover:bg-gold/20"
        }`
      }
    >
      <Icon className="size-3.5" />
    </button>
  );
}
