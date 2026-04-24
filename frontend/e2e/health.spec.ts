import { test, expect } from "@playwright/test";

test("health page loads with accessible content", async ({ page }) => {
  await page.goto("/health");

  // Accessible heading selector
  await expect(page.getByRole("heading", { name: "FinopsLite Health" })).toBeVisible();

  // Status text should appear
  await expect(page.getByText(/Status:/)).toBeVisible();

  // Service text should appear
  await expect(page.getByText(/Service:/)).toBeVisible();
});
