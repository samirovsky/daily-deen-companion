// Lazy loader for the bundled Uthmani Quran text (public/quran/<n>.json,
// one array of ayah strings per surah — Tanzil text, counts verified against
// src/lib/quran-data.ts at generation time). The sacred text is rendered
// exactly as sourced; never transform it.
const cache = new Map<number, Promise<string[]>>();

export function loadSurahText(surah: number): Promise<string[]> {
  let p = cache.get(surah);
  if (!p) {
    p = fetch(`/quran/${surah}.json`).then((r) => {
      if (!r.ok) throw new Error(`quran text ${surah}: HTTP ${r.status}`);
      return r.json() as Promise<string[]>;
    });
    p.catch(() => cache.delete(surah));
    cache.set(surah, p);
  }
  return p;
}
