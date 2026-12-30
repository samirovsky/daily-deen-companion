import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { loadProfile } from "@/lib/storage";
import { templateText } from "@/lib/tadabbur-templates";
import { List, X } from "lucide-react";

// Full-height writing surface for the tadabbur journal: the whole screen for
// the user's thoughts. Autosaves as they write and on close. Line breaks and
// bullets are stored verbatim.
export function TadabburPanel({
  open,
  initialValue,
  onSave,
  onClose,
}: {
  open: boolean;
  initialValue: string;
  onSave: (value: string) => void;
  onClose: () => void;
}) {
  const { t, lang } = useI18n();
  const [value, setValue] = useState(initialValue);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const latest = useRef(value);
  latest.current = value;

  useEffect(() => {
    if (!open) return;
    // A template only ever fills an empty entry — never overwrites writing.
    const seed =
      initialValue.trim().length > 0
        ? initialValue
        : templateText(loadProfile().tadabburTemplate, lang);
    setValue(seed);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onSave(latest.current);
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    setTimeout(() => areaRef.current?.focus(), 50);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Autosave while writing, without a write per keystroke.
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => onSave(latest.current), 1200);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, open]);

  if (!open) return null;

  const close = () => {
    onSave(latest.current);
    onClose();
  };

  // Prefix the line the caret sits on with "- ".
  const bulletCurrentLine = () => {
    const el = areaRef.current;
    if (!el) return;
    const pos = el.selectionStart;
    const start = value.lastIndexOf("\n", pos - 1) + 1;
    const line = value.slice(start, value.indexOf("\n", pos) === -1 ? undefined : value.indexOf("\n", pos));
    if (line.trimStart().startsWith("- ")) return;
    const next = `${value.slice(0, start)}- ${value.slice(start)}`;
    setValue(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(pos + 2, pos + 2);
    });
  };

  // Enter on a bullet line continues the list.
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter") return;
    const el = e.currentTarget;
    const pos = el.selectionStart;
    const start = value.lastIndexOf("\n", pos - 1) + 1;
    const current = value.slice(start, pos);
    if (!current.trimStart().startsWith("- ")) return;
    if (current.trim() === "-") return; // empty bullet: let Enter end the list
    e.preventDefault();
    const next = `${value.slice(0, pos)}\n- ${value.slice(pos)}`;
    setValue(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(pos + 3, pos + 3);
    });
  };

  const words = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="flex items-center gap-3 px-5 py-3 border-b border-black/5">
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-serif font-medium text-ink">{t("task.tadabbur")}</h2>
          <p className="text-[11px] text-zinc-500">{t("tadabbur.words", { n: words })}</p>
        </div>
        <button
          onClick={bulletCurrentLine}
          aria-label={t("tadabbur.bullet")}
          title={t("tadabbur.bullet")}
          className="size-9 rounded-lg border border-surface bg-surface flex items-center justify-center text-zinc-500 hover:text-gold"
        >
          <List className="size-4" />
        </button>
        <button
          onClick={close}
          aria-label={t("feedback.close")}
          className="size-9 rounded-lg bg-ink text-sand flex items-center justify-center"
        >
          <X className="size-4" />
        </button>
      </header>

      <textarea
        ref={areaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => onSave(latest.current)}
        placeholder={t("tadabbur.placeholder")}
        className="flex-1 w-full max-w-2xl mx-auto px-6 py-6 bg-transparent text-[15px] leading-loose text-ink outline-none resize-none"
      />
    </div>
  );
}
