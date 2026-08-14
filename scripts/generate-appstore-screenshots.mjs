// Renders App Store screenshots from the running dev server at exact device
// resolutions (the native apps display this identical UI in a WebView).
// iPhone 6.7" → 1290×2796 (430×932 @3x); iPad Pro 12.9" → 2048×2732 (@2x).
// Demo state is seeded honestly: a realistic mid-day log, a real streak the
// app computes itself — no fabricated numbers painted on top.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.SHOT_BASE ?? "http://localhost:8080";
const OUT = process.env.SHOT_OUT ?? "appstore-screenshots";
mkdirSync(OUT, { recursive: true });

const dateKey = (d) => d.toISOString().slice(0, 10);

// 24 days of history: most days fully prayed, Quran read, core tasks done.
function seed(lang, appearance) {
  const items = {};
  const today = new Date();
  for (let i = 24; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86_400_000);
    const key = dateKey(d);
    const full = i % 9 !== 0; // an honest streak with a few missed days
    const log = {
      date: key,
      prayers: {
        fajr: { farz: full, sunnah: full },
        dhuhr: { farz: full, sunnah: i % 2 === 0 },
        asr: { farz: full, sunnah: false },
        maghrib: { farz: full, sunnah: full },
        isha: { farz: full, sunnah: i % 3 === 0 },
        duha: i % 4 === 0,
        witr: full,
        tahajjud: false,
        taraweeh: false,
      },
      tasks: full
        ? { adhkar_morning: true, adhkar_evening: true, istighfar: true, salawat: true }
        : {},
      counters: full ? { istighfar: 100, salawat: 10 } : {},
      quran: { pagesRead: full ? 4 : 0, juzRead: full ? 1 : 0 },
    };
    if (i === 0) {
      // Today: a strong day nearly complete — keeps every derived number
      // (completion %, streak) consistent in the same frame.
      log.prayers = {
        fajr: { farz: true, sunnah: true },
        dhuhr: { farz: true, sunnah: true },
        asr: { farz: true, sunnah: false },
        maghrib: { farz: true, sunnah: true },
        isha: { farz: false, sunnah: false },
        duha: true,
        witr: false,
        tahajjud: false,
        taraweeh: false,
      };
      log.tasks = { adhkar_morning: true, adhkar_evening: true, istighfar: true, salawat: true };
      log.counters = { istighfar: 100, salawat: 10 };
      log.quran = { pagesRead: 4, juzRead: 1 };
    }
    items[`companion:log:${key}`] = JSON.stringify(log);
  }
  items["companion:profile"] = JSON.stringify({
    calcMethod: "MuslimWorldLeague",
    madhab: "shafi",
    notificationsEnabled: false,
    quranGoalDays: 60,
    latitude: 48.8566,
    longitude: 2.3522,
    language: lang,
    appearance,
    reciter: "sudais",
  });
  return items;
}

const DEVICES = [
  { tag: "iphone67", width: 430, height: 932, scale: 3 }, // → 1290×2796
  { tag: "ipad129", width: 1024, height: 1366, scale: 2 }, // → 2048×2732
  { tag: "mac", width: 1440, height: 900, scale: 2 }, // → 2880×1800 (Mac App Store 16:10)
];

// SHOT_LANG=ar renders the whole set in Arabic (for the ar-SA store listing).
const FORCE_LANG = process.env.SHOT_LANG;
const SHOTS = FORCE_LANG
  ? [
      { name: "1-today", path: "/", lang: FORCE_LANG, appearance: "day" },
      { name: "2-today-night", path: "/", lang: FORCE_LANG, appearance: "night" },
      { name: "3-reader", path: "/read/55", lang: FORCE_LANG, appearance: "day" },
      { name: "4-tasbeeh", path: "/tasbeeh", lang: FORCE_LANG, appearance: "day" },
      { name: "5-stats", path: "/analytics", lang: FORCE_LANG, appearance: "day" },
    ]
  : [
      { name: "1-today", path: "/", lang: "en", appearance: "day" },
      { name: "2-today-night", path: "/", lang: "en", appearance: "night" },
      { name: "3-reader", path: "/read/55", lang: "en", appearance: "day" },
      { name: "4-tasbeeh", path: "/tasbeeh", lang: "en", appearance: "day" },
      { name: "5-stats", path: "/analytics", lang: "en", appearance: "day" },
      { name: "6-today-arabic", path: "/", lang: "ar", appearance: "day" },
    ];

const browser = await chromium.launch();
for (const device of DEVICES) {
  for (const shot of SHOTS) {
    const ctx = await browser.newContext({
      viewport: { width: device.width, height: device.height },
      deviceScaleFactor: device.scale,
    });
    const page = await ctx.newPage();
    const items = seed(shot.lang, shot.appearance);
    await page.addInitScript((data) => {
      for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v);
    }, items);
    await page.goto(`${BASE}${shot.path}`);
    await page.waitForSelector('html[data-hydrated="true"]', { timeout: 30_000 });
    await page.waitForTimeout(1800); // fonts + theme application settle
    await page.screenshot({ path: join(OUT, `${device.tag}-${shot.name}.png`) });
    await ctx.close();
    console.log(`[shot] ${device.tag}-${shot.name}.png`);
  }
}
await browser.close();
