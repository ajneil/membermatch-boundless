import { test, expect } from "@playwright/test";

test("home page renders MemberMatch AI heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /MemberMatch AI/i })).toBeVisible();
});
