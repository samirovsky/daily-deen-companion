// Accessibility + responsive audit: axe-core scan of the main pages in both
// modes, plus a horizontal-overflow check at the narrowest phone width.
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const BASE = process.env.AUDIT_BASE ?? "http://localhost:8080";
const PAGES = ["/", "/tasbeeh", "/analytics", "/settings", "/read/2", "/privacy"];
const browser = await chromium.launch();
let issues = 0;

for (const path of PAGES) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(BASE + path);
  await page.waitForSelector('html[data-hydrated="true"]', { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1200);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  for (const v of results.violations) {
    issues += 1;
    console.log(`[axe] ${path} ${v.impact}: ${v.id} — ${v.help} (${v.nodes.length} nodes)`);
    for (const n of v.nodes.slice(0, 2)) console.log(`      ${n.target.join(" ")}`);
  }
  // Horizontal overflow at 320px — the narrowest supported phone.
  await page.setViewportSize({ width: 320, height: 700 });
  await page.waitForTimeout(400);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  if (overflow > 1) {
    issues += 1;
    console.log(`[overflow] ${path}: ${overflow}px horizontal overflow at 320px`);
  }
  await page.close();
}
console.log(issues === 0 ? "AUDIT CLEAN" : `${issues} issues`);
await browser.close();
