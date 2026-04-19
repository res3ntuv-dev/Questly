import { test, expect } from "@playwright/test";

test.describe("Auth pages", () => {
  test("login page renders", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /Zaloguj/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Google/i })).toBeVisible();
    await expect(page.getByPlaceholder(/ty@przyklad/i)).toBeVisible();
  });

  test("register page renders", async ({ page }) => {
    await page.goto("/register");
    await expect(page.getByRole("heading", { name: /Rejestracja/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Google/i })).toBeVisible();
  });

  test("login with wrong credentials shows error", async ({ page }) => {
    await page.goto("/login");
    await page.getByPlaceholder(/ty@przyklad/i).fill("nieistnieje@test.pl");
    await page.getByPlaceholder(/hasło/i).fill("wrongpassword123");
    await page.getByRole("button", { name: /Zaloguj się/i }).click();
    await expect(page.getByText(/Nieprawidłowy|błędny|niepoprawny/i)).toBeVisible({ timeout: 8000 });
  });

  test("register with short password shows error", async ({ page }) => {
    await page.goto("/register");
    await page.getByPlaceholder(/Jan/i).fill("Test User");
    await page.getByPlaceholder(/ty@przyklad/i).fill("newuser@test.pl");
    await page.getByPlaceholder(/hasło/i).fill("abc");
    await page.getByRole("button", { name: /Zarejestruj się/i }).click();
    await expect(page.getByText(/8 znaków/i)).toBeVisible({ timeout: 5000 });
  });

  test("unauthenticated /app redirects to login", async ({ page }) => {
    await page.goto("/app");
    await expect(page).toHaveURL(/login/);
  });
});
