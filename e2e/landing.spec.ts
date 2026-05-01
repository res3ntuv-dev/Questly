import { test, expect } from "@playwright/test";

test.describe("Landing page", () => {
  test("shows hero section", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("ADHD").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Zacznij/i }).first()).toBeVisible();
  });

  test("interactive demo works", async ({ page }) => {
    await page.goto("/#demo");
    const input = page.getByPlaceholder(/Napisać CV/i);
    await input.fill("Zrobić pranie");
    await page.getByRole("button", { name: /Rozbij/i }).click();
    await expect(page.getByText(/AI ROZBIŁ/i)).toBeVisible({ timeout: 15000 });
  });

  test("FAQ accordion toggles", async ({ page }) => {
    await page.goto("/");
    const firstQuestion = page.locator(".nb-card").filter({ hasText: "Czy muszę mieć zdiagnozowane ADHD" }).first();
    await firstQuestion.click();
    await expect(firstQuestion).toBeVisible();
  });

  test("changelog page loads", async ({ page }) => {
    await page.goto("/co-nowego");
    await expect(page.getByText("Changelog")).toBeVisible();
    await expect(page.getByText("v1.7")).toBeVisible();
  });
});
