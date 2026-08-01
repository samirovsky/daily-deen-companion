// Renders the app icon and splash screens from the app's own branding
// (ink night background, gold crescent — the identity used across the UI).
// Outputs the source images @capacitor/assets expects in assets/, then that
// tool fans them out to every iOS/Android size.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(root, "assets"), { recursive: true });

const INK = "#141210";
const GOLD = "#c9a227";
const SAND = "#f5efe2";

// A clean crescent: full disc minus an offset disc, plus a small star.
const mark = (size) => `
  <svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="g" cx="35%" cy="30%" r="90%">
        <stop offset="0%" stop-color="${GOLD}"/>
        <stop offset="100%" stop-color="#a07f1a"/>
      </radialGradient>
    </defs>
    <path d="M63,10 A42,42 0 1,0 63,90 A34,34 0 1,1 63,10 Z" fill="url(#g)"/>
    <path d="M72,38 l2.6,6.4 6.4,2.6 -6.4,2.6 -2.6,6.4 -2.6,-6.4 -6.4,-2.6 6.4,-2.6 Z" fill="url(#g)"/>
  </svg>`;

const page5 = (bg, content, w, h) =>
  `<!doctype html><html><body style="margin:0;width:${w}px;height:${h}px;background:${bg};display:flex;align-items:center;justify-content:center;">${content}</body></html>`;

const browser = await chromium.launch();
const shots = [
  // Icon: mark fills ~62% on ink. Stores mask their own corner radius.
  { file: "icon-only.png", w: 1024, h: 1024, html: page5(INK, mark(640), 1024, 1024) },
  {
    file: "icon-foreground.png", // Android adaptive foreground: mark in safe zone
    w: 1024,
    h: 1024,
    html: page5("transparent", mark(460), 1024, 1024),
  },
  { file: "icon-background.png", w: 1024, h: 1024, html: page5(INK, "", 1024, 1024) },
  { file: "splash.png", w: 2732, h: 2732, html: page5(SAND, mark(560), 2732, 2732) },
  { file: "splash-dark.png", w: 2732, h: 2732, html: page5(INK, mark(560), 2732, 2732) },
];

for (const s of shots) {
  const page = await browser.newPage({ viewport: { width: s.w, height: s.h } });
  await page.setContent(s.html);
  await page.screenshot({
    path: join(root, "assets", s.file),
    omitBackground: s.file === "icon-foreground.png",
  });
  await page.close();
  console.log(`[assets] ${s.file}`);
}
await browser.close();
