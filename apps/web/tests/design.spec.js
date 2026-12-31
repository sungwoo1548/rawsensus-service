import { test, expect } from "@playwright/test";
test("brand and primary actions follow the same theme on a narrow phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.route("**/api/feed", (route) =>
    route.fulfill({ json: { posts: [], next: null } }),
  );
  await page.goto("/classic");
  const logo = page.getByRole("button", { name: "Rawsensus", exact: true });
  await expect(logo).toBeVisible();
  await expect(logo.locator(".brand-mark")).toHaveCSS(
    "mask-image",
    /mark\.svg/,
  );
  await expect(logo.locator(".brand-wordmark")).toHaveCSS(
    "mask-image",
    /wordmark\.svg/,
  );
  await expect(
    page.locator('link[rel="icon"][type="image/svg+xml"]'),
  ).toHaveAttribute("href", "/favicon.svg");
  await expect(page.locator(".zero-feed")).toContainText(
    "오늘 먹은 음식 기록하기",
  );
  await expect(page.locator(".feed article")).toHaveCount(0);
  await expect(page.locator("link[rel=preload][as=image]")).toHaveCount(0);
  await expect(page.locator("link[rel=manifest]")).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );
  await page.evaluate(() =>
    document.documentElement.style.setProperty("--accent", "#185357"),
  );
  const accent = "rgb(24, 83, 87)";
  await expect(page.locator(".brand")).toHaveCSS("color", accent);
  await expect(logo.locator(".brand-mark")).toHaveCSS(
    "background-color",
    accent,
  );
  await expect(page.locator(".brand-wordmark")).toHaveCSS(
    "background-color",
    accent,
  );
  await page.locator("button.compose").click();
  await expect(page.locator(".commit .primary")).toHaveCSS(
    "background-color",
    accent,
  );
  await page.getByRole("button", { name: "닫기" }).click();
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Google로 로그인" }),
  ).toBeInViewport();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
