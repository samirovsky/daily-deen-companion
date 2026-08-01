// Renders the Daily Ihsan app icon and splash screens from the app's own
// branding: deep ink ground, gold crescent cradling an eight-pointed star
// (khatam) inside a fine geometric ring. @capacitor/assets fans the sources
// out to every iOS/Android size.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(root, "assets"), { recursive: true });

const INK = "#12100d";
const SAND = "#f5efe2";

// Eight-pointed star (khatam / rub el hizb): two overlapped squares.
const khatam = (cx, cy, r, extra) =>
  `<g transform="translate(${cx},${cy})" ${extra ?? ""}>
     <rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${r * 0.14}"/>
     <rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${r * 0.14}" transform="rotate(45)"/>
   </g>`;

// The mark: crescent open to the top-right, khatam star nested in its bay,
// ringed by a whisper-thin double circle with dot accents at the compass
// points — quiet, geometric, unmistakably Islamic without ornament overload.
const mark = (size, { ring = true } = {}) => `
  <svg width="${size}" height="${size}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e8c766"/>
        <stop offset="45%" stop-color="#c9a227"/>
        <stop offset="100%" stop-color="#8f6f14"/>
      </linearGradient>
      <linearGradient id="goldSoft" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e8c766" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#8f6f14" stop-opacity="0.55"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="42%" r="60%">
        <stop offset="0%" stop-color="#c9a227" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#c9a227" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="200" height="200" fill="none"/>
    <circle cx="100" cy="100" r="96" fill="url(#glow)"/>
    ${
      ring
        ? `<circle cx="100" cy="100" r="86" fill="none" stroke="url(#goldSoft)" stroke-width="1.2"/>
           <circle cx="100" cy="100" r="80.5" fill="none" stroke="url(#goldSoft)" stroke-width="0.6"/>
           <g fill="url(#gold)">
             <circle cx="100" cy="14" r="2.2"/><circle cx="100" cy="186" r="2.2"/>
             <circle cx="14" cy="100" r="2.2"/><circle cx="186" cy="100" r="2.2"/>
           </g>`
        : ""
    }
    <!-- Crescent: disc minus an offset disc (via mask), open to the top-right -->
    <mask id="crescent">
      <circle cx="94" cy="100" r="60" fill="white"/>
      <circle cx="120" cy="88" r="52" fill="black"/>
    </mask>
    <rect width="200" height="200" fill="url(#gold)" mask="url(#crescent)"/>
    <!-- Khatam star cradled in the crescent's bay -->
    ${khatam(128, 96, 16, 'fill="url(#gold)"')}
  </svg>`;

const page = (bg, content, w, h) =>
  `<!doctype html><html><body style="margin:0;width:${w}px;height:${h}px;background:${bg};display:flex;align-items:center;justify-content:center;">${content}</body></html>`;

const browser = await chromium.launch();
const shots = [
  { file: "icon-only.png", w: 1024, h: 1024, html: page(INK, mark(820), 1024, 1024) },
  {
    file: "icon-foreground.png", // Android adaptive: mark inside the safe zone
    w: 1024,
    h: 1024,
    html: page("transparent", mark(560, { ring: false }), 1024, 1024),
  },
  { file: "icon-background.png", w: 1024, h: 1024, html: page(INK, "", 1024, 1024) },
  { file: "splash.png", w: 2732, h: 2732, html: page(SAND, mark(620, { ring: false }), 2732, 2732) },
  { file: "splash-dark.png", w: 2732, h: 2732, html: page(INK, mark(620, { ring: false }), 2732, 2732) },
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
