import { test, expect } from "@playwright/test";
test("brand and primary actions follow the same theme on a narrow phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await page.locator(".brand").waitFor();
  const firstPhoto = page.locator(".feed .food").first();
  await expect(firstPhoto).toHaveAttribute("fetchpriority", "high");
  await expect(firstPhoto).toHaveAttribute(
    "src",
    await page.locator("link[rel=preload][as=image]").getAttribute("href"),
  );
  await page.evaluate(() =>
    document.documentElement.style.setProperty("--accent", "#185357"),
  );
  const accent = "rgb(24, 83, 87)";
  await expect(page.locator(".brand")).toHaveCSS("color", accent);
  await expect(page.locator(".brand-mark")).toHaveCSS(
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
