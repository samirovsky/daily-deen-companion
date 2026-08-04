import { expect, test, type Page } from "@playwright/test";

// Critical user journeys. Each test starts from a clean local state so it
// never depends on another test or on leftover browser storage.
// Interactions only count once React has hydrated — before that, handlers are
// not attached and clicks are silently lost.
async function waitForHydration(page: Page) {
  await page.waitForSelector("html[data-hydrated='true']", { timeout: 30_000 });
}

async function freshApp(page: Page, profilePatch: Record<string, unknown> = {}) {
  await page.goto("/");
  await waitForHydration(page);
  await page.evaluate((patch) => {
    localStorage.clear();
    localStorage.setItem(
      "companion:profile",
      JSON.stringify({
        calcMethod: "MuslimWorldLeague",
        madhab: "shafi",
        notificationsEnabled: false,
        quranGoalDays: 60,
        language: "en",
        ...patch,
      }),
    );
  }, profilePatch);
  await page.reload();
  await waitForHydration(page);
  await expect(page.getByRole("heading", { name: /Prayer Consistency/i })).toBeVisible();
}

const todayKey = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `companion:log:${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

test("logging prayers moves the completion percentage through its weighted ladder", async ({
  page,
}) => {
  await freshApp(page);
  await expect(page.getByText("0% Complete")).toBeVisible();

  for (const name of ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  // Fard alone is 60% by design: voluntary practice is required beyond it.
  await expect(page.getByText("60% Complete")).toBeVisible();

  const rawatib = page.getByRole("button", { name: /^Sunnah [0-9+]+$/ });
  const count = await rawatib.count();
  expect(count).toBe(4); // Asr has no confirmed rawatib
  for (let i = 0; i < count; i++) await rawatib.nth(i).click();
  await expect(page.getByText("80% Complete")).toBeVisible();

  // The log survives a reload (local-first persistence).
  await page.reload();
  await waitForHydration(page);
  await expect(page.getByText("80% Complete")).toBeVisible();
});

test("applying a preset requires confirmation and then materializes its tasks", async ({
  page,
}) => {
  await freshApp(page);
  await page.goto("/settings");
  await waitForHydration(page);

  // Target the preset by its stable hook, never by position.
  const quranRow = page.getByTestId("preset-quran");
  await expect(quranRow).toBeVisible();
  await quranRow.getByRole("button", { name: "Apply", exact: true }).click();

  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Quran-focused");
  await dialog.getByRole("button", { name: "Apply", exact: true }).click();

  const profile = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("companion:profile") ?? "{}"),
  );
  expect(profile.practicePreset).toBe("quran");
  expect(profile.quranGoalDays).toBe(30);
  // Al-Baqarah must never be scheduled daily.
  const baqarah = (profile.surahGoals ?? []).find((g: { surah: number }) => g.surah === 2);
  if (baqarah) expect(baqarah.cadence).toBe("weekly");

  await page.goto("/");
  await waitForHydration(page);
  await expect(page.getByText("Read Surah Al-Mulk")).toBeVisible();
  await expect(page.getByText("Goal: Khatm in 30 days")).toBeVisible();
});

test("the two notepads persist independently on the same day", async ({ page }) => {
  await freshApp(page, { enabledTasks: ["reflection", "tadabbur"] });

  await expect(page.getByRole("button", { name: /Notes/i })).toHaveCount(2);

  // Target each notepad by its own task row, never by position.
  const tadabburRow = page.locator("div.card-surface").filter({ hasText: "Tadabbur journal" });
  const reflectionRow = page.locator("div.card-surface").filter({ hasText: "Reflect on today" });

  await tadabburRow.getByRole("button", { name: /Notes/i }).click();
  await tadabburRow.locator("textarea").fill("TADABBUR-ENTRY");
  await tadabburRow.locator("textarea").blur();

  await reflectionRow.getByRole("button", { name: /Notes/i }).click();
  await reflectionRow.locator("textarea").fill("DAY-REFLECTION-ENTRY");
  await reflectionRow.locator("textarea").blur();

  const log = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "{}"), todayKey());
  // Distinct fields — one must never overwrite the other.
  expect(log.reflection).toBe("TADABBUR-ENTRY");
  expect(log.dayNote).toBe("DAY-REFLECTION-ENTRY");
  expect(log.tasks.tadabbur).toBe(true);
  expect(log.tasks.reflection).toBe(true);
});

test("the Quran reader renders scripture and play switches to pause", async ({ page }) => {
  await freshApp(page);
  await page.goto("/read/1");
  await waitForHydration(page);

  // Al-Fatiha renders as ONE flowing paragraph — ayat run on and wrap
  // naturally rather than sitting one per line — with all seven markers.
  const flowing = page.locator("main p.font-arabic");
  await expect(flowing).toHaveCount(1);
  const text = (await flowing.innerText()).replace(/\s+/g, " ");
  // Ayah numbers render inside circular marks as Arabic-Indic digits.
  const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  for (let n = 1; n <= 7; n++) {
    expect(text).toContain(String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]));
  }
  expect(text).toContain("ٱلْحَمْدُ"); // real Uthmani scripture, not a placeholder

  const play = page.getByRole("button", { name: "Play recitation" });
  await expect(play).toBeVisible();
  await play.click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible({ timeout: 20_000 });
});

test("switching to Arabic flips the document to RTL and translates the interface", async ({
  page,
}) => {
  await freshApp(page);
  await page.goto("/settings");
  await waitForHydration(page);
  await page.getByRole("button", { name: "العربية" }).click();

  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.getByText("اللغة")).toBeVisible();

  await page.goto("/");
  await waitForHydration(page);
  await expect(page.getByText("المواظبة على الصلاة")).toBeVisible();
  // Religious text stays Arabic in every language — and so does it here.
  await expect(page.getByText("أذكار الصباح")).toBeVisible();
});

test("feedback can be submitted without an account", async ({ page }) => {
  await freshApp(page);
  await page.getByRole("button", { name: /Send feedback/i }).click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Idea", exact: true }).click();
  await dialog.locator("textarea").fill("Automated acceptance test — please ignore.");

  const request = page.waitForRequest(
    (r) => r.url().includes("/rest/v1/feedback") && r.method() === "POST",
  );
  await dialog.getByRole("button", { name: "Send", exact: true }).click();
  const posted = await request;
  // The submission must not carry an account or personal identifiers.
  const body = JSON.parse(posted.postData() ?? "{}");
  expect(body.user_id ?? null).toBeNull();
  expect(body.category).toBe("idea");
});

test("the admin page offers OTP sign-in when signed out — never a blank screen", async ({
  page,
}) => {
  await page.goto("/admin");
  await waitForHydration(page);
  // Signed out: the one and only sign-in surface in the app appears here.
  await expect(page.getByTestId("otp-email")).toBeVisible();
  await expect(page.getByTestId("otp-send")).toBeVisible();
  // No password field and no OAuth buttons on the admin sign-in.
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
});

test("robots.txt and sitemap.xml are served and keep private pages out", async ({ page }) => {
  const robots = await page.request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const robotsBody = await robots.text();
  expect(robotsBody).toContain("Disallow: /admin");
  expect(robotsBody).toContain("Sitemap:");

  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const sitemapBody = await sitemap.text();
  expect(sitemapBody).toContain("/read/114");
  expect(sitemapBody).not.toContain("/admin");
});

test("canonical and structured data are in the raw server HTML, not just after hydration", async ({
  page,
}) => {
  // Crawlers read the served document — head() links/scripts only appear
  // post-hydration, so these two must come from the root shell.
  const res = await page.request.get("/read/2");
  const html = await res.text();
  expect(html).toContain('rel="canonical"');
  expect(html).toContain("/read/2");
  expect(html).toContain("application/ld+json");
  expect(html).toContain("Surah Al-Baqarah");

  // Private pages carry no canonical.
  const admin = await page.request.get("/admin");
  expect(await admin.text()).not.toContain('rel="canonical"');
});
