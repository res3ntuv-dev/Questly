import { test, expect } from "@playwright/test";

test.describe("Error pages", () => {
  test("404 page shows not-found UI", async ({ page }) => {
    await page.goto("/ta-strona-nie-istnieje-xyz");
    await expect(page.getByText("404")).toBeVisible();
    await expect(page.getByRole("link", { name: /Strona główna/i })).toBeVisible();
  });
});
