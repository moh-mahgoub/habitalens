import { test, expect } from "@playwright/test";
test("mobile exploration", async ({ page: p }) => {
  await p.goto("./");
  await expect(p.locator("#angle")).toContainText("Elevation");
  await p.locator("#slider").fill("100");
  await p.getByText("Report", { exact: true }).click();
  await p.getByText("Save assessment", { exact: true }).click();
  await p.locator("#lang").click();
  await expect(p.locator("html")).toHaveAttribute("dir", "rtl");
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});
test("fallback", async ({ page: p }) => {
  await p.goto("./");
  await p.locator("#loc").click();
  await expect(p.locator("#mapbox input").first()).toBeVisible();
  await p.locator("nav button").nth(1).click();
  await expect(p.locator("#view button").first()).toBeVisible();
  await p.context().setOffline(true);
  await p.locator("nav button").first().click();
  await p.locator('[data-m="06-21"]').click();
  await expect(p.locator("#stats")).toContainText("Daylight");
});
