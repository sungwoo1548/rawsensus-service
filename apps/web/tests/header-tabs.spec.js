import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

test.use({
  viewport: { width: 320, height: 650 },
  isMobile: true,
  hasTouch: true,
});
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".sf-post")).toHaveCount(3);
});

test("compact tab bar and search keep separate results and scroll positions", async ({
  page,
}) => {
  const tabs = page.getByRole("navigation");
  const names = ["홈", "한입", "지도", "검색", "프로필"];
  const actions = tabs.getByRole("button");
  await expect(actions).toHaveCount(names.length);
  for (const [i, name] of names.entries()) {
    await expect(actions.nth(i)).toHaveAccessibleName(name);
    expect((await actions.nth(i).boundingBox()).height).toBeGreaterThanOrEqual(
      44,
    );
  }
  await page.locator("main").evaluate((el) => (el.scrollTop = 235));
  await button(tabs, "검색").click();
  const field = page.getByRole("searchbox");
  await field.fill("정돈");
  await expect(page.locator(".gd-row")).toHaveCount(2);
  await button(page, "매장").click();
  await expect(page.locator(".gd-row")).toHaveCount(1);
  await button(tabs, "홈").click();
  await expect(page.locator(".sf-post")).toHaveCount(3);
  await expect
    .poll(() => page.locator("main").evaluate((el) => el.scrollTop))
    .toBe(235);
  await button(tabs, "검색").click();
  await expect(field).toHaveValue("정돈");
  await expect(button(page, "매장")).toHaveAttribute("aria-pressed", "true");
  await button(page, "메뉴 비교").click();
  await expect(page.locator(".gd-row")).toHaveCount(2);
});

test("switching to following includes only records from followed authors", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  await tap("Rawsensus 피드 선택");
  await tap("팔로잉");
  await expect(page.locator(".sf-post")).toHaveCount(0);
  await tap("평가자 둘러보기");
  await tap("팔로우");
  await tap("돌아가기");
  await expect(page.locator(".sf-post")).toHaveCount(3);
  await tap("팔로잉 피드 선택");
  await tap("전체 피드");
  await expect(button(page, "Rawsensus 피드 선택")).toBeVisible();
  await tap("Rawsensus 피드 선택");
  await tap("로컬 체험 안내");
  await expect(page.getByRole("dialog")).toContainText("이 브라우저에만 저장");
});

test("header shortcuts open liked and saved collections directly", async ({
  page,
}) => {
  const first = page.getByRole("article", { name: "땀땀" });
  await button(first, "좋아요").click();
  await button(first, "메뉴 저장").click();
  await button(page, "좋아요한 메뉴").click();
  await expect(button(page, "좋아요")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".gp-grid")).toContainText("매운 소곱창 쌀국수");
  await button(page, "홈").click();
  await button(page, "Rawsensus 피드 선택").click();
  await button(page, "저장한 메뉴").click();
  await expect(button(page, "저장")).toHaveAttribute("aria-pressed", "true");
  await button(page, "프로필 메뉴").click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("home and profile start a tasting from the header, journal lives in the profile", async ({
  page,
}) => {
  const top = page.getByRole("banner");
  const bar = page.getByRole("navigation");
  await expect(button(bar, "기록하기")).toHaveCount(0);
  await expect(button(bar, "내 기록")).toHaveCount(0);
  const plus = button(top, "기록하기");
  expect((await plus.boundingBox()).x).toBeLessThan(30);
  await plus.click();
  await page.getByLabel("식당 이름").fill("돌담집");
  await button(page, "돌아가기").click();
  await button(bar, "프로필").click();
  await plus.click();
  await expect(page.getByLabel("식당 이름")).toHaveValue("돌담집");
  await button(page, "돌아가기").click();
  await button(page, "내 기록").click();
  await expect(top).toContainText("내 기록");
  await expect(button(bar, "프로필")).toHaveAttribute("aria-current", "page");
});

test("photo search opens a menu and returns to the gallery", async ({
  page,
}) => {
  await button(page, "검색").click();
  await expect(page.locator(".gx-tiles button")).toHaveCount(6);
  await button(page, "땀땀 양지 쌀국수").click();
  await expect(page.locator(".gd-hero")).toContainText("양지 쌀국수");
  await expect(button(page, "검색")).toHaveAttribute("aria-current", "page");
  await button(page, "돌아가기").click();
  await button(page, "혼밥").click();
  await expect(page.locator(".gx-tiles button")).toHaveCount(4);
  await button(page, "메뉴 비교").click();
  await expect(page.locator(".gd-row")).toHaveCount(4);
});

test("one bite at a time with shared bookmarks and navigation to the selected pin", async ({
  page,
}) => {
  await page.route("https://tiles.stadiamaps.com/**", (r) => r.abort());
  await button(page, "한입").click();
  const dishes = page.locator(".sb-bite");
  await expect(dishes.first()).toBeInViewport({ ratio: 0.98 });
  await button(dishes.first(), "다음 한입").click();
  const next = dishes.nth(1);
  await expect(next).toBeInViewport({ ratio: 0.98 });
  await button(next, "좋아요").click();
  await button(next, "메뉴 저장").click();
  await button(next, "매장 댓글").click();
  await expect(page.getByRole("dialog")).toContainText("정돈 강남점");
  await button(page, "닫기").click();
  await button(next, "스페셜 등심 돈카츠").click();
  await expect(page.locator(".gd-hero")).toContainText("정돈 강남점");
  await button(page, "돌아가기").click();
  await expect(next).toBeInViewport({ ratio: 0.98 });
  await button(page, "지도").click();
  await expect(page.locator(".gd-hero")).toContainText("정돈 강남점");
  await expect(button(page, "지도")).toHaveAttribute("aria-current", "page");
  await button(page, "홈").click();
  const post = page.getByRole("article", { name: "정돈 강남점" });
  await expect(button(post, "좋아요")).toHaveAttribute("aria-pressed", "true");
  await expect(button(post, "메뉴 저장")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("profile follow count opens the list, including empty and unfollowed states", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  const sheet = page.getByRole("dialog", { name: "팔로우한 평가자" });
  await tap("프로필");
  await expect(page.locator("main")).not.toContainText("팔로우한 평가자");
  await tap("팔로우 0명");
  await expect(sheet).toContainText("아직 팔로우한 평가자가 없어요");
  await tap("평가자 둘러보기");
  await tap("팔로우");
  await tap("돌아가기");
  await expect(sheet).toHaveCount(0);
  await page.reload();
  await expect(page.locator("main")).not.toContainText("해솔");
  await tap("팔로우 1명");
  await expect(sheet).toContainText("해솔");
  await tap("닫기");
  await expect(sheet).toHaveCount(0);
  await tap("팔로우 1명");
  await tap("해솔의 기록 보기");
  await expect(page.getByRole("banner")).toContainText("해솔의 기록");
  await tap("팔로잉");
  await tap("돌아가기");
  await tap("팔로우 0명");
  await expect(sheet).not.toContainText("해솔");
});
