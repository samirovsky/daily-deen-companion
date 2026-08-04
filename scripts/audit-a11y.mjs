// Accessibility + responsive audit.
//
// Coverage:
//  - axe-core WCAG 2 A/AA on every page (default profile)
//  - axe on the Today page across ALL theme x day/night combinations
//  - axe on Today + reader in Arabic (RTL) and Spanish
//  - horizontal-overflow check on every page at 320/375/768/1024/1366px
//    in English and Arabic
// Anything found prints and sets a non-zero issue count — regressions fail loudly.
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const BASE = process.env.AUDIT_BASE ?? "http://localhost:8080";
const PAGES = ["/", "/tasbeeh", "/analytics", "/settings", "/read/2", "/privacy"];
const WIDTHS = [320, 375, 768, 1024, 1366];
const THEMES = ["sanctuary", "midnight", "olive", "azure"];

const browser = await chromium.launch();
let issues = 0;

async function newPage(profile = {}, viewport = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  await page.addInitScript((p) => {
    localStorage.setItem(
      "companion:profile",
      JSON.stringify({
        calcMethod: "MuslimWorldLeague",
        madhab: "shafi",
        notificationsEnabled: false,
        quranGoalDays: 60,
        ...p,
      }),
    );
  }, profile);
  return { ctx, page };
}

async function settle(page, path) {
  await page.goto(BASE + path);
  await page.waitForSelector('html[data-hydrated="true"]', { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1000);
}

async function axeScan(page, label) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  for (const v of results.violations) {
    issues += 1;
    console.log(`[axe] ${label} ${v.impact}: ${v.id} — ${v.help} (${v.nodes.length} nodes)`);
    for (const n of v.nodes.slice(0, 2)) console.log(`      ${n.target.join(" ")}`);
  }
}

// 1. Every page, default profile
for (const path of PAGES) {
  const { ctx, page } = await newPage();
  await settle(page, path);
  await axeScan(page, path);
  await ctx.close();
}

// 2. Today across all theme x mode combinations
for (const appTheme of THEMES) {
  for (const appearance of ["day", "night"]) {
    const { ctx, page } = await newPage({ appTheme, appearance });
    await settle(page, "/");
    await axeScan(page, `/ [${appTheme}/${appearance}]`);
    await ctx.close();
  }
}

// 3. RTL Arabic and Spanish on Today + reader
for (const language of ["ar", "es"]) {
  for (const path of ["/", "/read/2"]) {
    const { ctx, page } = await newPage({ language });
    await settle(page, path);
    await axeScan(page, `${path} [${language}]`);
    await ctx.close();
  }
}

// 4. Overflow matrix: every page x width x en/ar
for (const language of ["en", "ar"]) {
  const { ctx, page } = await newPage({ language }, { width: 390, height: 844 });
  for (const path of PAGES) {
    await settle(page, path);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForTimeout(250);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (overflow > 1) {
        issues += 1;
        console.log(`[overflow] ${path} [${language}] ${width}px: ${overflow}px horizontal overflow`);
      }
    }
  }
  await ctx.close();
}

console.log(issues === 0 ? "AUDIT CLEAN" : `${issues} issues`);
await browser.close();
process.exit(issues === 0 ? 0 : 1);
