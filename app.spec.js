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
test("permission denial and throttled wind preserve solar controls", async ({
  page: p,
}) => {
  await p.addInitScript(() =>
    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        getUserMedia: async () => {
          throw new Error("denied");
        },
      },
    }),
  );
  await p.route(/open-meteo\.com/, (r) =>
    r.fulfill({ status: 429, headers: { "Access-Control-Allow-Origin": "*" } }),
  );
  await p.goto("./");
  await p.getByRole("button", { name: "Camera", exact: true }).click();
  await p.getByText("Start camera", { exact: true }).click();
  await expect(p.locator("#view")).toContainText("Camera unavailable");
  await p.getByText("Wind", { exact: true }).click();
  await p.locator("#view button").first().click();
  await expect(p.locator("#view")).toContainText("Rate limit");
  await p.locator("nav button").first().click();
  await expect(p.locator("#angle")).toContainText("Elevation");
});
