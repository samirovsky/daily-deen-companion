// Quran recitation audio (official recordings) + speech synthesis helpers.
//
// Quranic text is played from real recitations by renowned reciters —
// ayah-by-ayah from everyayah.com, whole surahs from mp3quran.net (verified
// working for all three reciters). Non-Quranic text (hadith, adhkar,
// translations) uses the browser's speech synthesis with a male voice
// preferred, as a pronunciation aid.

export type ReciterKey = "sudais" | "dossari" | "muaiqly";

export interface ReciterInfo {
  key: ReciterKey;
  arabic: string;
  translit: string;
  ayahBase: string; // everyayah.com folder — files are SSSAAA.mp3
  surahBase: string; // mp3quran.net folder — files are SSS.mp3
}

export const RECITERS: ReciterInfo[] = [
  {
    key: "sudais",
    arabic: "عبد الرحمن السديس",
    translit: "Abdurrahman As-Sudais",
    ayahBase: "https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps",
    surahBase: "https://server11.mp3quran.net/sds",
  },
  {
    key: "dossari",
    arabic: "ياسر الدوسري",
    translit: "Yasser Ad-Dossari",
    ayahBase: "https://everyayah.com/data/Yasser_Ad-Dussary_128kbps",
    surahBase: "https://server11.mp3quran.net/yasser",
  },
  {
    key: "muaiqly",
    arabic: "ماهر المعيقلي",
    translit: "Maher Al-Muaiqly",
    ayahBase: "https://everyayah.com/data/MaherAlMuaiqly128kbps",
    surahBase: "https://server12.mp3quran.net/maher",
  },
];

export const DEFAULT_RECITER: ReciterKey = "sudais";

function reciter(key: ReciterKey): ReciterInfo {
  return RECITERS.find((r) => r.key === key) ?? RECITERS[0];
}

const pad3 = (n: number) => String(n).padStart(3, "0");

let audio: HTMLAudioElement | null = null;
let queue: string[] = [];

export function stopAudio() {
  queue = [];
  if (audio) {
    audio.pause();
    audio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function playQueue() {
  const next = queue.shift();
  if (!next) return;
  audio = new Audio(next);
  audio.onended = () => playQueue();
  void audio.play().catch(() => {});
}

// Play one ayah, or a consecutive range within a surah.
export function playAyahRange(
  key: ReciterKey,
  surah: number,
  ayah: number,
  ayahEnd?: number,
) {
  stopAudio();
  const r = reciter(key);
  const last = ayahEnd ?? ayah;
  queue = [];
  for (let a = ayah; a <= last; a++) {
    queue.push(`${r.ayahBase}/${pad3(surah)}${pad3(a)}.mp3`);
  }
  playQueue();
}

export function playSurah(key: ReciterKey, surah: number) {
  stopAudio();
  queue = [`${reciter(key).surahBase}/${pad3(surah)}.mp3`];
  playQueue();
}

// Play a single verified recording URL (e.g. Hisn al-Muslim native adhkar).
export function playUrl(url: string) {
  stopAudio();
  queue = [url];
  playQueue();
}

// --- Speech synthesis (non-Quranic text), male voice preferred ---

const MALE_VOICE_HINTS: Record<string, string[]> = {
  ar: ["Majed", "Tarik", "Hamza"],
  en: ["Daniel", "Aaron", "Alex", "Google UK English Male", "Microsoft David"],
  fr: ["Thomas", "Nicolas", "Paul", "Microsoft Paul"],
};

function pickVoice(langCode: string): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  const prefix = langCode.slice(0, 2);
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  const hints = MALE_VOICE_HINTS[prefix] ?? [];
  for (const hint of hints) {
    const hit = matching.find((v) => v.name.includes(hint));
    if (hit) return hit;
  }
  return matching[0] ?? null;
}

export function speak(text: string, langCode: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  stopAudio();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langCode;
  utterance.rate = 0.85;
  const voice = pickVoice(langCode);
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}
