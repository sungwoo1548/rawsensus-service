import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

test("guide and classic feed remain separate on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.route("**/api/feed*", (route) =>
    route.fulfill({ json: { posts: [], next: null } }),
  );
  await page.goto("/classic");
  const trial = page.getByRole("link", {
    name: "새 가이드로 돌아가기",
  });
  await expect(trial).toHaveAttribute("href", "/");
  await trial.click();
  await expect(page.locator(".sf-post")).toHaveCount(3);
  await expect(page.locator(".guide-notice")).toContainText(
    "이 브라우저에만 저장",
  );
  const calls = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/"))
      calls.push(request.url());
  });
  await page.goto("/guide/");
  await button(page, "기록하기").click();
  await expect(page.getByRole("region", { name: "가심비" })).toBeVisible();
  expect(calls).toEqual([]);
  await page.goto("/guide");
  await page.getByRole("link", { name: "기존 공용 피드" }).click();
  await expect(trial).toBeVisible();
  await expect(page.locator(".sf-post")).toHaveCount(0);
});
