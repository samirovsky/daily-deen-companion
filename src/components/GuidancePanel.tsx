import { guidanceFor } from "@/lib/guidance";
import { useI18n } from "@/lib/i18n";
import { Volume2 } from "lucide-react";

// Text-to-speech via the browser's built-in speechSynthesis — no network,
// no dependencies. Arabic voice quality varies by device; this is a
// pronunciation aid, not a substitute for proper recitation.
function speak(text: string, langCode: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langCode;
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
}

function SpeakButtons({ arabic, main }: { arabic: string; main?: string }) {
  const { t, lang, locale } = useI18n();
  return (
    <span className="inline-flex gap-1 shrink-0">
      <button
        onClick={() => speak(arabic, "ar-SA")}
        aria-label={t("guide.listenAr")}
        title={t("guide.listenAr")}
        className="size-7 rounded-full bg-gold/10 text-gold hover:bg-gold/20 flex items-center justify-center"
      >
        <Volume2 className="size-3.5" />
      </button>
      {lang !== "ar" && main && (
        <button
          onClick={() => speak(main, locale)}
          aria-label={t("guide.listen")}
          title={t("guide.listen")}
          className="size-7 rounded-full bg-zinc-100 text-zinc-500 hover:text-ink flex items-center justify-center text-[9px] font-bold"
        >
          {lang.toUpperCase()}
        </button>
      )}
    </span>
  );
}

export function GuidancePanel({ guidanceKey }: { guidanceKey: string }) {
  const { t, lang } = useI18n();
  const guidance = guidanceFor(guidanceKey);
  if (!guidance) return null;

  return (
    <div className="border-t border-black/5 px-4 py-4 space-y-4 bg-parchment/50 rounded-b-[14px]">
      {guidance.why.length > 0 && (
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-[0.18em] text-gold font-bold">
            {t("guide.why")}
          </p>
          {guidance.why.map((ev, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-arabic text-base leading-loose text-ink rtl text-right flex-1">
                  {ev.arabic}
                </p>
                <SpeakButtons arabic={ev.arabic} main={lang === "fr" ? ev.fr : ev.en} />
              </div>
              {lang !== "ar" && (
                <p className="text-xs text-zinc-600 italic leading-relaxed">
                  "{lang === "fr" ? ev.fr : ev.en}"
                </p>
              )}
              <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                {ev.ref}
              </p>
            </div>
          ))}
        </div>
      )}

      {guidance.items.length > 0 && (
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-[0.18em] text-gold font-bold">
            {t("guide.how")}
          </p>
          {guidance.items.map((item, i) => (
            <div key={i} className="space-y-1.5 pb-3 border-b border-black/5 last:border-0 last:pb-0">
              <div className="flex items-start justify-between gap-2">
                <p className="font-arabic text-lg leading-loose text-ink rtl text-right flex-1">
                  {item.arabic}
                  {item.repeat && (
                    <span className="inline-block mx-2 px-1.5 py-0.5 rounded bg-gold/15 text-gold text-[10px] font-sans font-bold align-middle">
                      ×{item.repeat}
                    </span>
                  )}
                </p>
                <SpeakButtons arabic={item.arabic} main={lang === "fr" ? item.fr : item.en} />
              </div>
              {lang !== "ar" && (
                <>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">{item.translit}</p>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {lang === "fr" ? item.fr : item.en}
                  </p>
                </>
              )}
              {item.ref && (
                <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                  {item.ref}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
