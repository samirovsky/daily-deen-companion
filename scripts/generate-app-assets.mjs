// Renders the Daily Ihsan app icon and splash screens: a gold calligraphic
// crescent whose lower tip flows into a knotted loop, on a deep teal ground —
// warm cream surround on the light splash. @capacitor/assets fans the sources
// out to every iOS/Android size.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(root, "assets"), { recursive: true });

const TEAL_HI = "#2a7263";
const TEAL_LO = "#153f37";
const CREAM = "#f7f2e3";

// The mark: crescent open to the top-right; its lower tip extends into a
// calligraphic tail that sweeps under the bay and closes in a loop — one
// continuous gesture, like a signature.
const mark = (size) => `
  <svg width="${size}" height="${size}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gold" x1="12%" y1="8%" x2="88%" y2="92%">
        <stop offset="0%" stop-color="#eed695"/>
        <stop offset="50%" stop-color="#cfa53a"/>
        <stop offset="100%" stop-color="#9a7a1e"/>
      </linearGradient>
    </defs>
    <mask id="crescent">
      <circle cx="92" cy="82" r="50" fill="white"/>
      <circle cx="114" cy="72" r="44" fill="black"/>
    </mask>
    <rect width="200" height="200" fill="url(#gold)" mask="url(#crescent)"/>
    <!-- Tail: from the crescent's lower tip, sweep down-right and loop -->
    <path d="M 62 112
             C 72 134, 98 150, 122 148
             C 146 145, 156 129, 147 119
             C 138 110, 121 115, 121 130
             C 121 146, 140 155, 160 147"
          fill="none" stroke="url(#gold)" stroke-width="9.5" stroke-linecap="round"/>
  </svg>`;

const tealGround = `background:linear-gradient(135deg,${TEAL_HI},${TEAL_LO})`;
// Light splash mirrors the brand card: teal tile on warm cream.
const tile = (inner, tileSize) =>
  `<div style="width:${tileSize}px;height:${tileSize}px;${tealGround};border-radius:${Math.round(
    tileSize * 0.22,
  )}px;display:flex;align-items:center;justify-content:center;box-shadow:0 ${tileSize * 0.04}px ${
    tileSize * 0.12
  }px rgba(21,63,55,0.28);">${inner}</div>`;

const page = (bg, content, w, h) =>
  `<!doctype html><html><body style="margin:0;width:${w}px;height:${h}px;${bg};display:flex;align-items:center;justify-content:center;">${content}</body></html>`;

const browser = await chromium.launch();
const shots = [
  { file: "icon-only.png", w: 1024, h: 1024, html: page(tealGround, mark(900), 1024, 1024) },
  {
    file: "icon-foreground.png", // Android adaptive: mark inside the safe zone
    w: 1024,
    h: 1024,
    html: page("background:transparent", mark(600), 1024, 1024),
  },
  { file: "icon-background.png", w: 1024, h: 1024, html: page(tealGround, "", 1024, 1024) },
  { file: "splash.png", w: 2732, h: 2732, html: page(`background:${CREAM}`, tile(mark(560), 760), 2732, 2732) },
  { file: "splash-dark.png", w: 2732, h: 2732, html: page(tealGround, mark(620), 2732, 2732) },
];

for (const s of shots) {
  const p = await browser.newPage({ viewport: { width: s.w, height: s.h } });
  await p.setContent(s.html);
  await p.screenshot({
    path: join(root, "assets", s.file),
    omitBackground: s.file === "icon-foreground.png",
  });
  await p.close();
  console.log(`[assets] ${s.file}`);
}
await browser.close();
