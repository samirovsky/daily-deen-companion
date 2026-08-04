// The basmala is not an ayah of any surah except Al-Fatiha (where it is
// officially verse 1); At-Tawbah (9) opens without it. The bundled Tanzil
// text prepends it to verse 1 of every other surah, so the reader splits it
// off for display as its own unnumbered line. The split slices the sourced
// string exactly — the sacred text is never rewritten.
//
// Surahs 95 and 97 carry a shadda on the opening ba (بِّسْمِ) in this text,
// hence the optional shadda in the pattern.
// Written in escapes because the text uses alef-wasla (U+0671), visually
// identical to plain alef in most editors — an invisible mismatch trap.
const BASMALA_RE = new RegExp("^\u0628\u0651?\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u0651\u064e\u0647\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0652\u0645\u064e\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0650\u064a\u0645\u0650\\s+", "u");

export interface SplitSurah {
  /** The basmala line to render above the text, or null (surahs 1 and 9). */
  basmala: string | null;
  /** The surah's numbered ayat, with the basmala removed from verse 1. */
  ayat: string[];
}

export function splitBasmala(surah: number, ayat: string[]): SplitSurah {
  if (surah === 1 || surah === 9 || ayat.length === 0) {
    return { basmala: null, ayat };
  }
  const m = ayat[0].match(BASMALA_RE);
  if (!m) return { basmala: null, ayat };
  return {
    basmala: m[0].trim(),
    ayat: [ayat[0].slice(m[0].length), ...ayat.slice(1)],
  };
}

/** Whether recitation of this surah from the start should begin with the
 *  basmala as a separate audio segment. Al-Fatiha's basmala is its verse 1
 *  (already in the ayah audio); At-Tawbah has none. */
export function needsBasmalaAudio(surah: number): boolean {
  return surah !== 1 && surah !== 9;
}

/** Closing formula shown when a surah is completed — an app display
 *  convention, never part of the Quran text. */
export const SADAQALLAH = "صَدَقَ ٱللَّهُ ٱلْعَظِيمُ";
