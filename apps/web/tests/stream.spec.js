import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
test.beforeEach(async ({ page }) => {
  await page.route("https://tiles.stadiamaps.com/**", (r) => r.abort());
  await page.goto("/");
  await expect(page.locator(".sf-post")).toHaveCount(3);
});
const post = (page, name) => page.getByRole("article", { name, exact: true });

test("swiping changes the dish, double tap and bookmark persist independently in the profile", async ({
  page,
}) => {
  const first = post(page, "땀땀");
  const gallery = first.locator(".sf-rail");
  const like = button(first, "좋아요");
  await gallery.evaluate((el) => (el.scrollLeft = el.clientWidth));
  await expect(first.locator(".sf-name")).toContainText("양지 쌀국수");
  await expect(button(first, "양지 쌀국수")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await gallery.dblclick();
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await button(first, "매운 소곱창 쌀국수").click();
  await expect(like).toHaveAttribute("aria-pressed", "false");
  await button(first, "메뉴 저장").click();
  await page.reload();
  await expect(button(first, "메뉴 저장")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await button(page, "프로필").click();
  await button(page, "저장").click();
  await expect(page.locator(".gp-grid")).toHaveText("매운 소곱창 쌀국수");
  await button(page, "좋아요").click();
  await expect(page.locator(".gp-grid")).toHaveText("양지 쌀국수");
  await button(page, "땀땀 양지 쌀국수").click();
  await expect(page.locator(".gd-hero")).toContainText("양지 쌀국수");
  await button(page, "돌아가기").click();
  await expect(button(page, "좋아요")).toHaveAttribute("aria-pressed", "true");
  await button(page, "홈").click();
  await button(first, "양지 쌀국수").click();
  await like.click();
  await page.reload();
  await expect(like).toHaveAttribute("aria-pressed", "false");
  await expect(first.locator(".sf-counter")).toHaveText("2/2");
});

test("stories open full-screen then navigate to the right restaurant", async ({
  page,
}) => {
  await button(page, "매운 소곱창 쌀국수 스토리").click();
  const story = page.getByRole("dialog", { name: "메뉴 스토리" });
  await expect(story).toContainText("땀땀");
  await button(story, "다음 스토리").click();
  await expect(story).toContainText("정돈 강남점");
  await button(story, "메뉴 평가 보기").click();
  await expect(page.locator(".gd-hero")).toContainText("스페셜 등심 돈카츠");
  await button(page, "돌아가기").click();
  await expect(page.locator(".sf-stories")).toBeInViewport();
  await button(page, "기록하기").click();
  await expect(page.getByLabel("식당 이름")).toBeVisible();
});

test("the map returns to the same post and selected menu", async ({ page }) => {
  const second = post(page, "정돈 강남점");
  await button(second, "안심 돈카츠").click();
  await button(second, "더 보기").click();
  await button(page, "지도에서 보기").click();
  await expect(page.locator(".gd-hero")).toContainText("안심 돈카츠");
  await button(page, "목록").click();
  await expect(second.locator(".sf-venue")).toBeInViewport();
  await expect(second.locator(".sf-name")).toContainText("안심 돈카츠");
  await button(page, "지도").click();
  await expect(page.locator(".gd-hero")).toContainText("안심 돈카츠");
});
