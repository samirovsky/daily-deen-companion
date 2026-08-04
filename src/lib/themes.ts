// App-wide palettes. These drive the CSS custom properties declared in
// src/styles.css, so switching a theme restyles every screen — Today,
// Settings, the reader chrome and the admin panel — not just one component.
//
// Each palette is a complete, deliberate set: a calm background, a deep ink
// for text, a warm accent, and a raised surface. Contrast between ink and
// background is kept high enough to read comfortably in every one.
export type AppThemeKey = "sanctuary" | "midnight" | "olive" | "azure";

// Day / night is a MODE, separate from the palette choice. "auto" follows the
// device's colour-scheme preference. Night applies the midnight palette; day
// applies the user's chosen light palette.
export type Appearance = "day" | "night" | "auto";

export interface AppTheme {
  key: AppThemeKey;
  // oklch values, matching how styles.css declares the palette.
  ink: string;
  sand: string; // page background
  parchment: string; // subtle raised background
  gold: string; // accent
  goldSoft: string;
  foreground: string;
  card: string;
  surface: string; // raised surface: inputs, list rows
  surfaceBorder: string;
  dark: boolean;
}

export const APP_THEMES: AppTheme[] = [
  {
    // The original palette: warm parchment and deep teal-ink.
    key: "sanctuary",
    ink: "oklch(0.28 0.03 180)",
    sand: "oklch(0.985 0.008 85)",
    parchment: "oklch(0.97 0.012 85)",
    gold: "oklch(0.62 0.11 70)",
    goldSoft: "oklch(0.88 0.05 80)",
    foreground: "oklch(0.2 0.02 180)",
    card: "oklch(1 0 0)",
    surface: "oklch(1 0 0)",
    surfaceBorder: "oklch(0.9 0.012 85)",
    dark: false,
  },
  {
    // Dark: for night reading and late tahajjud.
    key: "midnight",
    ink: "oklch(0.93 0.012 85)",
    sand: "oklch(0.17 0.015 250)",
    parchment: "oklch(0.22 0.018 250)",
    gold: "oklch(0.78 0.09 75)",
    goldSoft: "oklch(0.45 0.06 75)",
    foreground: "oklch(0.93 0.012 85)",
    card: "oklch(0.23 0.018 250)",
    surface: "oklch(0.24 0.02 250)",
    surfaceBorder: "oklch(0.34 0.02 250)",
    dark: true,
  },
  {
    // Muted green, restful on the eyes.
    key: "olive",
    ink: "oklch(0.3 0.035 145)",
    sand: "oklch(0.975 0.014 130)",
    parchment: "oklch(0.95 0.02 130)",
    gold: "oklch(0.56 0.09 120)",
    goldSoft: "oklch(0.86 0.05 130)",
    foreground: "oklch(0.24 0.03 145)",
    card: "oklch(1 0 0)",
    surface: "oklch(1 0 0)",
    surfaceBorder: "oklch(0.89 0.02 130)",
    dark: false,
  },
  {
    // Cool and quiet, closer to a printed mushaf's blue-grey.
    key: "azure",
    ink: "oklch(0.3 0.04 250)",
    sand: "oklch(0.98 0.01 240)",
    parchment: "oklch(0.95 0.018 240)",
    gold: "oklch(0.58 0.1 250)",
    goldSoft: "oklch(0.87 0.05 245)",
    foreground: "oklch(0.24 0.035 250)",
    card: "oklch(1 0 0)",
    surface: "oklch(1 0 0)",
    surfaceBorder: "oklch(0.89 0.018 240)",
    dark: false,
  },
];

export const DEFAULT_APP_THEME: AppThemeKey = "sanctuary";

export function themeFor(key: AppThemeKey | undefined): AppTheme {
  return APP_THEMES.find((t) => t.key === key) ?? APP_THEMES[0];
}

export const LIGHT_THEMES = APP_THEMES.filter((t) => !t.dark);

export function systemPrefersDark(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveDark(appearance: Appearance | undefined): boolean {
  if (appearance === "night") return true;
  if (appearance === "day") return false;
  return systemPrefersDark(); // auto (and undefined → auto)
}

// The palette that should actually be on screen for a given profile state:
// night mode always renders the dark palette; day mode renders the chosen
// light palette (a stored "midnight" palette choice from before modes existed
// counts as asking for night).
export function effectiveTheme(
  appearance: Appearance | undefined,
  palette: AppThemeKey | undefined,
): AppTheme {
  const wantsNight = resolveDark(appearance) || (appearance == null && palette === "midnight");
  if (wantsNight) return APP_THEMES.find((t) => t.dark)!;
  const chosen = themeFor(palette);
  return chosen.dark ? APP_THEMES[0] : chosen;
}

// Writes the resolved palette onto the document root. Applied after mount
// only — touching this during render would diverge from the server's markup.
export function applyAppearance(
  appearance: Appearance | undefined,
  palette: AppThemeKey | undefined,
) {
  applyTheme(effectiveTheme(appearance, palette));
}

// Backwards-compatible entry point (palette only).
export function applyAppTheme(key: AppThemeKey | undefined) {
  applyTheme(effectiveTheme(undefined, key));
}

function applyTheme(theme: AppTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--sanctuary-ink", theme.ink);
  root.style.setProperty("--sanctuary-sand", theme.sand);
  root.style.setProperty("--sanctuary-parchment", theme.parchment);
  root.style.setProperty("--sanctuary-gold", theme.gold);
  // AA-contrast companion for small gold text: deep on light themes,
  // lifted on dark ones (dark ground needs a LIGHTER accent to pass).
  root.style.setProperty(
    "--color-gold-deep",
    theme.dark ? "oklch(0.82 0.1 75)" : "oklch(0.5 0.11 70)",
  );
  root.style.setProperty("--sanctuary-gold-soft", theme.goldSoft);
  root.style.setProperty("--foreground", theme.foreground);
  root.style.setProperty("--card", theme.card);
  root.style.setProperty("--card-foreground", theme.foreground);
  root.style.setProperty("--popover", theme.card);
  root.style.setProperty("--popover-foreground", theme.foreground);
  root.dataset.appTheme = theme.key;
  // Cards are a translucent white wash by default, which disappears on a dark
  // background; flip the wash for dark palettes.
  root.style.setProperty("--card-wash", theme.dark ? "black" : "white");
  root.style.setProperty("--card-wash-amount", theme.dark ? "35%" : "85%");
  root.style.setProperty("--surface", theme.surface);
  root.style.setProperty("--surface-border", theme.surfaceBorder);
  root.style.setProperty("--border", theme.surfaceBorder);
  root.style.setProperty("--input", theme.surfaceBorder);
}
