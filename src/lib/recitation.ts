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

// --- Playback state store ---
// One clip plays at a time. Every play site (guidance buttons, chapter and
// surah players, daily verse, reader views) subscribes to this store, so a
// playing button shows pause, everything else shows play, and the reader
// knows exactly which ayah is sounding (it is simply the queue position).

export type PlaybackStatus = "idle" | "playing" | "paused";

export interface PlaybackState {
  source: string | null; // stable id of the playing clip, chosen by the caller
  status: PlaybackStatus;
  surah?: number; // set for ayah-queue playback
  ayah?: number; // current ayah number (1-based) for ayah-queue playback
}

let state: PlaybackState = { source: null, status: "idle" };
const listeners = new Set<(s: PlaybackState) => void>();

function setState(next: PlaybackState) {
  state = next;
  listeners.forEach((l) => l(state));
}

export function getPlayback(): PlaybackState {
  return state;
}

export function subscribePlayback(fn: (s: PlaybackState) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Live position of the current audio element — used for the word glide.
// Returns null when nothing is loaded.
export function getAudioProgress(): { time: number; duration: number } | null {
  if (!audio || !audio.duration || Number.isNaN(audio.duration)) return null;
  return { time: audio.currentTime, duration: audio.duration };
}

let audio: HTMLAudioElement | null = null;
// Fetch-ahead pool: the next queue files start buffering while the current
// ayah plays, so per-ayah playback has no audible gap at boundaries.
const preloaded = new Map<string, HTMLAudioElement>();
const PRELOAD_AHEAD = 2;

function preloadAhead() {
  for (const url of queue.slice(0, PRELOAD_AHEAD)) {
    if (!preloaded.has(url)) {
      const a = new Audio(url);
      a.preload = "auto";
      preloaded.set(url, a);
    }
  }
  // Never hold more than a handful of elements.
  if (preloaded.size > PRELOAD_AHEAD * 3) {
    for (const k of [...preloaded.keys()].slice(0, preloaded.size - PRELOAD_AHEAD)) {
      if (!queue.includes(k)) preloaded.delete(k);
    }
  }
}

let queue: string[] = [];
let queueSurah: number | undefined;
let queueFirstAyah: number | undefined;
let queueIndex = 0;
let queuePreludes = 0; // leading unnumbered tracks (the basmala) before ayah 1

export function stopAudio() {
  queue = [];
  preloaded.clear();
  queueSurah = undefined;
  queueFirstAyah = undefined;
  if (audio) {
    audio.pause();
    audio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  if (state.status !== "idle") setState({ source: null, status: "idle" });
}

export function pausePlayback() {
  if (audio && state.status === "playing") {
    audio.pause();
    setState({ ...state, status: "paused" });
  }
}

export function resumePlayback() {
  if (audio && state.status === "paused") {
    void audio.play().catch(() => {});
    setState({ ...state, status: "playing" });
  }
}

// The sounding ayah for a queue position. During a prelude track (the
// basmala) the ayah is 0 — no numbered verse is sounding; the reader
// highlights the basmala line instead. EXACT by construction.
export function queueAyahAt(index: number, firstAyah: number, preludes: number): number {
  return index < preludes ? 0 : firstAyah + (index - preludes);
}

function playQueue(source: string) {
  const next = queue.shift();
  if (!next) {
    setState({ source: null, status: "idle" });
    return;
  }
  const ready = preloaded.get(next);
  preloaded.delete(next);
  audio = ready ?? new Audio(next);
  preloadAhead();
  audio.onended = () => {
    queueIndex += 1;
    playQueue(source);
  };
  void audio.play().catch(() => {});
  setState({
    source,
    status: "playing",
    surah: queueSurah,
    ayah:
      queueFirstAyah != null
        ? queueAyahAt(queueIndex, queueFirstAyah, queuePreludes)
        : undefined,
  });
}

function startQueue(
  source: string,
  urls: string[],
  surah?: number,
  firstAyah?: number,
  preludes = 0,
) {
  stopAudio();
  queue = urls;
  queueSurah = surah;
  queueFirstAyah = firstAyah;
  queueIndex = 0;
  queuePreludes = preludes;
  playQueue(source);
}

// Play one ayah, or a consecutive range within a surah. The current ayah is
// tracked exactly (queue position) — this powers the reader indicator.
export function playAyahRange(
  key: ReciterKey,
  surah: number,
  ayah: number,
  ayahEnd?: number,
  source?: string,
) {
  const r = reciter(key);
  const last = ayahEnd ?? ayah;
  const urls: string[] = [];
  // Recitation from the start of a surah opens with the basmala — everyayah
  // hosts it as the unnumbered track SSS000.mp3. Al-Fatiha's basmala IS its
  // ayah 1 and At-Tawbah has none, so neither takes a prelude.
  const withBasmala = ayah === 1 && surah !== 1 && surah !== 9;
  if (withBasmala) urls.push(`${r.ayahBase}/${pad3(surah)}000.mp3`);
  for (let a = ayah; a <= last; a++) {
    urls.push(`${r.ayahBase}/${pad3(surah)}${pad3(a)}.mp3`);
  }
  startQueue(
    source ?? `ayahs:${surah}:${ayah}:${last}`,
    urls,
    surah,
    ayah,
    withBasmala ? 1 : 0,
  );
}

export function playSurah(key: ReciterKey, surah: number, source?: string) {
  startQueue(source ?? `surah:${surah}`, [`${reciter(key).surahBase}/${pad3(surah)}.mp3`], surah);
}

// Continuous recitation for the reader: ONE gapless whole-surah recording.
// These mp3quran.net murattal recordings open with the basmala themselves
// (except At-Tawbah), so no prelude track is needed here.
// rather than a queue of per-ayah files, which interrupted the recitation at
// every ayah boundary while the next file loaded.
//
// The trade-off: with a single file there is no per-ayah boundary in the
// audio, and no verified ayah-timing data exists for these reciters, so the
// reader's ayah indicator is ESTIMATED from playback position (see
// ayahAtProgress in src/lib/quran-progress.ts). It is approximate — never
// present it as an exact ayah position.
export function playSurahContinuous(key: ReciterKey, surah: number, source: string) {
  startQueue(source, [`${reciter(key).surahBase}/${pad3(surah)}.mp3`], surah);
}

// Play a single verified recording URL (e.g. Hisn al-Muslim native adhkar).
export function playUrl(url: string, source?: string) {
  startQueue(source ?? `url:${url}`, [url]);
}

// --- Speech synthesis (non-Quranic text), male voice preferred ---

const MALE_VOICE_HINTS: Record<string, string[]> = {
  ar: ["Majed", "Tarik", "Hamza"],
  en: ["Daniel", "Aaron", "Alex", "Google UK English Male", "Microsoft David"],
  fr: ["Thomas", "Nicolas", "Paul", "Microsoft Paul"],
  es: ["Jorge", "Diego", "Enrique", "Microsoft Pablo"],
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
