// Lightweight i18n: EN / FR / AR UI translations.
// Religious texts (Quran, hadith, duas, adhkar, tasbeeh phrases) are NEVER
// translated — they always render in their original Arabic. Only UI chrome
// and the translation line accompanying religious content switch language.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { loadProfile, saveProfile } from "./storage";
import { DEFAULT_LANG, LOCALES, isLang, localeDef, type Lang } from "./locales/registry";

export type { Lang };
export { LOCALES, isLang };
export const LANGS: { key: Lang; label: string }[] = LOCALES.map((l) => ({ key: l.key, label: l.label }));

export function translate(
  lang: Lang,
  key: string,
  params?: Record<string, string | number>,
): string {
  let s = localeDef(lang).dict[key] ?? localeDef(DEFAULT_LANG).dict[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      s = s.replaceAll(`{${k}}`, String(v));
    }
  }
  return s;
}

export function localeFor(lang: Lang): string {
  return localeDef(lang).locale;
}

interface I18nContextValue {
  lang: Lang;
  dir: "ltr" | "rtl";
  locale: string;
  setLang: (l: Lang) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  // Start with "en" on both server and first client render to avoid a
  // hydration mismatch, then adopt the persisted language.
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    const saved = loadProfile().language;
    if (isLang(saved) && saved !== lang) setLangState(saved);
    // Adopt a language restored by a cloud profile pull (fresh device).
    const onRemoteSync = () => {
      const pulled = loadProfile().language;
      if (isLang(pulled)) setLangState(pulled);
    };
    window.addEventListener("companion:remote-sync", onRemoteSync);
    return () => window.removeEventListener("companion:remote-sync", onRemoteSync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang;
    document.documentElement.dir = localeDef(lang).dir;
  }, [lang]);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      dir: localeDef(lang).dir,
      locale: localeFor(lang),
      setLang: (l: Lang) => {
        setLangState(l);
        saveProfile({ ...loadProfile(), language: l });
      },
      t: (key, params) => translate(lang, key, params),
    }),
    [lang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
