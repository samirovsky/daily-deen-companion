// Single registry of app languages. Adding a language = one locale file in
// this directory + one entry here; direction, date locale, picker label, and
// dictionary all derive from this list. Religious texts are exempt from
// localization by design — they always render in Arabic.
import en from "./en";
import fr from "./fr";
import ar from "./ar";
import es from "./es";

export interface LocaleDef {
  key: string;
  label: string; // shown in the language picker, in its own language
  dir: "ltr" | "rtl";
  locale: string; // BCP 47 tag for date/number formatting
  dict: Record<string, string>;
}

export const LOCALES = [
  { key: "en", label: "English", dir: "ltr", locale: "en-US", dict: en },
  { key: "fr", label: "Français", dir: "ltr", locale: "fr-FR", dict: fr },
  { key: "ar", label: "العربية", dir: "rtl", locale: "ar", dict: ar },
  { key: "es", label: "Español", dir: "ltr", locale: "es-ES", dict: es },
] as const satisfies readonly LocaleDef[];

export type Lang = (typeof LOCALES)[number]["key"];

export const DEFAULT_LANG: Lang = "en";

export function localeDef(lang: Lang): LocaleDef {
  return LOCALES.find((l) => l.key === lang) ?? LOCALES[0];
}

export function isLang(x: unknown): x is Lang {
  return typeof x === "string" && LOCALES.some((l) => l.key === x);
}
