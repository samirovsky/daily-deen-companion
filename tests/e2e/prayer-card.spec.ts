import { expect, test } from "@playwright/test";

for (const language of ["en", "fr", "ar", "es"]) {
  test(`prayer buttons fit their labels on a small iPhone (${language})`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.addInitScript(
      (lang) => localStorage.setItem("companion:profile", JSON.stringify({ language: lang })),
      language,
    );
    await page.goto("/");
    await page.waitForSelector(`html[data-hydrated="true"][lang="${language}"]`);

    const overflowing = await page.locator("main button[aria-pressed]").evaluateAll((buttons) =>
      buttons.filter((b) => b.textContent?.trim() && b.scrollWidth > b.clientWidth).map((b) => b.textContent),
    );
    expect(overflowing).toEqual([]);
  });
}
