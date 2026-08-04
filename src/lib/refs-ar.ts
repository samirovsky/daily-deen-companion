// Arabic rendering of scholarly references ("Sahih al-Bukhari 1" →
// «صحيح البخاري ١»). Derived mechanically from the English ref strings that
// already exist in guidance.ts/content.ts — book-name mapping plus
// Arabic-Indic digits, surah names from the canonical list in quran-data.
// Nothing here invents attribution: it re-expresses the exact same source.
import { SURAHS } from "./quran-data";

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const arDigits = (s: string) => s.replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);

const BOOKS: [RegExp, string][] = [
  [/^Sahih al-Bukhari/i, "صحيح البخاري"],
  [/^Sahih Muslim/i, "صحيح مسلم"],
  [/^Sunan Abi Dawud/i, "سنن أبي داود"],
  [/^Sunan at-Tirmidhi/i, "سنن الترمذي"],
  [/^Sunan an-Nasa'i/i, "سنن النسائي"],
  [/^Sunan Ibn Majah/i, "سنن ابن ماجه"],
  [/^Musnad Ahmad/i, "مسند أحمد"],
  [/^Muwatta/i, "موطأ مالك"],
  [/^An-Nasa'i \(al-Kubra\)[^,]*, Sahih al-Jami'/i, "النسائي في الكبرى، وصححه الألباني في صحيح الجامع"],
  [/^Al-Hakim, authenticated by al-Albani \(Sahih al-Jami'/i, "المستدرك للحاكم، وصححه الألباني في صحيح الجامع"],
];

/** Arabic form of a reference string. Surah refs resolve the surah's Arabic
 *  name from the canonical list; hadith refs map the collection name and
 *  keep the exact number. Falls back to the original string untouched. */
export function refAr(ref: string): string {
  const surah = ref.match(/^Surah .*? (\d+):([\d-]+)/);
  if (surah) {
    const info = SURAHS.find((s) => s.n === Number(surah[1]));
    if (info) return `سورة ${info.arabic}، الآية ${arDigits(surah[2])}`;
  }
  for (const [re, ar] of BOOKS) {
    if (re.test(ref)) {
      const num = ref.match(/(\d[\d,:-]*)\)?$/);
      return num ? `${ar} (${arDigits(num[1])})` : ar;
    }
  }
  return ref;
}
