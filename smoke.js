import { chromium, expect } from "@playwright/test";
const baseURL = "https://moh-mahgoub.github.io/habitalens/";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  if (process.env.GITHUB_SHA) {
    await expect
      .poll(
        async () => {
          const response = await page.request.get(
            "revision.txt?rev=" + process.env.GITHUB_SHA,
          );
          return (await response.text()).trim();
        },
        { timeout: 120000, intervals: [3000, 5000] },
      )
      .toBe(process.env.GITHUB_SHA);
  }
  const response = await page.goto("./", { waitUntil: "domcontentloaded" });
  expect(response.ok()).toBe(true);
  await expect(page).toHaveTitle(/HabitaLens/);
  await expect(page.locator("main")).toContainText(/.{20}/);
  await expect(page.locator("main input[type=range]").first()).toBeAttached();
  expect(errors).toEqual([]);
  console.log(
    "Verified mobile application shell and interactive controls at",
    baseURL,
  );
} finally {
  await browser.close();
}
