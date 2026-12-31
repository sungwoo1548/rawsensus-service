import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

test("compare full apps, open a chosen screen and find the same bookmark in another app", async ({
  page,
}) => {
  test.setTimeout(50000);
  const api = [];
  await page.route("**/api/**", (r) => {
    api.push(r.request().url());
    return r.abort();
  });
  await page.route("https://tiles.stadiamaps.com/**", (r) => r.abort());
  await page.setViewportSize({ width: 1340, height: 880 });
  await page.goto("/looks.html");
  const grid = page.locator(".phone-screen");
  await expect(grid).toHaveCount(5);
  await expect(page.locator(".phone").last()).toBeInViewport();
  const ready = async (id, screen) => {
    const f = page.frameLocator("iframe").nth(id - 1);
    await expect(
      f.locator(
        '[data-app="' + id + '"][data-screen="' + screen + '"] a.edition-icon',
      ),
    ).toBeVisible();
  };
  await Promise.all([1, 2, 3, 4, 5].map((i) => ready(i, "home")));
  await button(page, "식사 기록").click();
  await expect(page).toHaveURL(/looks.html#write/);
  await Promise.all([1, 2, 3, 4, 5].map((i) => ready(i, "write")));
  await button(page, "두 개씩").click();
  await expect(grid).toHaveCount(2);
  const pick = page.getByLabel("비교할 앱");
  await pick.nth(1).selectOption("2");
  await expect(
    page.frameLocator("iframe").nth(1).locator(".film-develop"),
  ).toBeVisible();
  await page.setViewportSize({ width: 320, height: 640 });
  await button(page, "첫 화면").click();
  await expect(
    page.frameLocator("iframe").first().locator(".issue"),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.getByRole("link", { name: "단골 매거진 첫 화면 열기" }).click();
  await button(page, "스페셜 등심 돈카츠 저장").click();
  await page.getByRole("link", { name: "앱 5개 비교" }).click();
  await button(page, "내 식사").click();
  await page.getByRole("link", { name: "입맛 연구실 내 식사 열기" }).click();
  await button(page, "저장 1").click();
  await expect(page.locator(".specimen")).toHaveCount(1);
  await expect(page.locator(".specimen")).toContainText("스페셜 등심 돈카츠");
  await button(page, "내 활동과 도구").click();
  await button(page, "평가 연습하기").click();
  await expect(page.getByRole("dialog")).toContainText("신라면");
  expect(api).toEqual([]);
});
