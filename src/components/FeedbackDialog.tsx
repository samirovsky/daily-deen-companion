import { useEffect, useRef, useState } from "react";
import { submitFeedback, type FeedbackInput } from "@/lib/reporting";
import { useI18n } from "@/lib/i18n";
import { Check, X } from "lucide-react";

const CATEGORIES: FeedbackInput["category"][] = ["bug", "idea", "other"];

// A self-contained modal rather than the Radix Dialog: this panel mounts on
// the Today screen, and the Radix dialog chunk resolves a second React copy
// under the dev optimizer, crashing on render and forcing the error boundary
// to regenerate the whole tree (which silently drops in-flight taps).
export function FeedbackDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const [category, setCategory] = useState<FeedbackInput["category"]>("bug");
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = () => {
    onOpenChange(false);
    setTimeout(() => {
      setMessage("");
      setContact("");
      setDone(false);
      setError(null);
    }, 200);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector("textarea")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const send = async () => {
    if (!message.trim() || busy) return;
    setBusy(true);
    setError(null);
    const res = await submitFeedback({ category, message: message.trim(), contact: contact.trim() });
    setBusy(false);
    if (res.error) setError(t("feedback.error"));
    else setDone(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("feedback.title")}
        className="w-full max-w-md rounded-2xl bg-background p-5 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h2 className="text-base font-serif font-medium text-ink">{t("feedback.title")}</h2>
            <p className="text-xs text-zinc-500 mt-0.5">{t("feedback.desc")}</p>
          </div>
          <button
            onClick={close}
            aria-label={t("feedback.close")}
            className="size-8 rounded-full text-zinc-400 hover:text-ink flex items-center justify-center shrink-0"
          >
            <X className="size-4" />
          </button>
        </div>

        {done ? (
          <div className="py-6 flex flex-col items-center gap-3 text-center">
            <span className="size-10 rounded-full bg-gold/15 text-gold flex items-center justify-center">
              <Check className="size-5" />
            </span>
            <p className="text-sm text-ink">{t("feedback.thanks")}</p>
            <button
              onClick={close}
              className="h-10 px-4 rounded-lg bg-ink text-sand text-sm font-medium"
            >
              {t("feedback.close")}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`h-10 rounded-lg text-sm font-medium ${
                    category === c
                      ? "bg-ink text-sand"
                      : "bg-surface border border-surface text-zinc-600"
                  }`}
                >
                  {t(`feedback.${c}`)}
                </button>
              ))}
            </div>

            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                {t("feedback.message")}
              </span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                maxLength={4000}
                placeholder={t("feedback.placeholder")}
                className="w-full text-sm rounded-lg border border-surface bg-surface p-3 outline-none focus:border-gold resize-y"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                {t("feedback.contact")}
              </span>
              <input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                maxLength={200}
                placeholder={t("feedback.contactHint")}
                className="w-full h-10 rounded-lg border border-surface bg-surface px-3 text-sm"
              />
            </label>

            {error && <p className="text-xs text-destructive">{error}</p>}

            <button
              onClick={send}
              disabled={busy || !message.trim()}
              className="w-full h-10 rounded-lg bg-ink text-sand text-sm font-medium disabled:opacity-50"
            >
              {busy ? "…" : t("feedback.send")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
