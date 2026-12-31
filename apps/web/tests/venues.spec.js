import { test, expect } from "@playwright/test";
import { button, openJournal, enterPrices } from "./guide-helpers";
import { venueId } from "../src/features/gourmet/venue";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
test.beforeEach(async ({ page }) => {
  await page.route("https://tiles.stadiamaps.com/**", (r) => r.abort());
  await page.goto("/");
  await expect(page.locator(".sf-post .sf-venue b").first()).toHaveText("땀땀");
});
test("store menu changes, comment tags and original visit status survive a visit", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  const venue = page.getByRole("article", { name: "땀땀" });
  await button(venue, "인정메뉴").click();
  await expect(page.getByRole("dialog")).toContainText(
    "낸 가격 이상에도 다시 사 먹겠다고",
  );
  await tap("닫기");
  await tap("해솔의 방문 기록 4회");
  await tap("닫기");
  await button(venue, "매장 댓글").click();
  await page.getByLabel("댓글 내용").fill("숙주 더 받을 수 있나요?");
  await tap("댓글 등록");
  await tap("닫기");
  await button(venue, "양지 쌀국수").click();
  await expect(page.locator(".sf-post .sf-venue b").first()).toHaveText("땀땀");
  await expect(button(venue, "인정메뉴")).toHaveCount(0);
  await expect(venue.locator(".sf-copy p")).toContainText("라임");
  await button(venue, "먹어봤어요").click();
  await tap("덜 짜요");
  await tap("네");
  await tap("내 평가 저장하고 비교");
  await tap("돌아가기");
  await button(venue, "매장 댓글").click();
  await expect(page.getByLabel("댓글 메뉴 태그")).toHaveValue("양지 쌀국수");
  await page.getByLabel("댓글 내용").fill("라임을 나중에 넣었어요");
  await tap("댓글 등록");
  await page.reload();
  await button(venue, "매장 댓글").click();
  await expect(page.locator(".rc-list article").first()).toContainText("방문");
  await expect(page.locator(".rc-list article").nth(1)).toContainText("미방문");
  await tap("#매운 소곱창 쌀국수");
  await expect(page.locator(".rc-list")).not.toContainText("라임을 나중에");
  await expect(page.locator(".rc-list")).toContainText("숙주 더");
  await tap("내 댓글 삭제");
  await expect(page.locator(".rc-list")).not.toContainText("숙주 더");
  await tap("닫기");
  await button(
    page.getByRole("article", { name: "정돈 강남점" }),
    "매장 댓글",
  ).click();
  await expect(page.locator(".rc-list")).not.toContainText("라임을 나중에");
});
test("different menu stays in one place and starts a distinct visit series", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  await page.setViewportSize({ width: 320, height: 690 });
  await tap("기록하기");
  await page.getByLabel("식당 이름").fill("나의 단골집");
  await page.getByLabel("먹은 메뉴").fill("제육");
  await enterPrices(page, 10000, 10000);
  await tap("시식 기록 저장");
  await tap("재방문 기록하기");
  await tap("거의 같음");
  await enterPrices(page, 10000, 12000);
  await tap("다른 메뉴");
  await page.getByLabel("먹은 메뉴").fill("된장찌개");
  await expect(button(page, "거의 같음")).toHaveCount(0);
  await enterPrices(page, 10000, 8000);
  await tap("같은 메뉴");
  await expect(button(page, "거의 같음")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await tap("다른 메뉴");
  await expect(page.getByLabel("먹은 메뉴")).toHaveValue("된장찌개");
  await tap("재방문 기록 저장");
  await page.reload();
  await expect(page.locator(".rv-menus button")).toHaveCount(2);
  await expect(page.locator(".rv-status")).toContainText("가심비 80");
  await tap("제육");
  await expect(page.locator(".rv-status")).toContainText("가심비 100");
  await tap("재방문 기록하기");
  await enterPrices(page, 10000, 12000);
  await tap("거의 같음");
  await tap("재방문 기록 저장");
  await tap("내 방문 기록 2회");
  await expect(page.locator(".rh-body")).toContainText("100 → 120");
  await expect(page.locator(".rh-body")).not.toContainText("된장찌개");
  await tap("닫기");
  await openJournal(page);
  await expect(page.locator("main")).toContainText("방문한 매장 1곳");
  await expect(page.locator(".rh-mine")).toHaveCount(2);
  await expect(page.locator("main")).not.toContainText("신라면 기준");
  await tap("프로필");
  await expect(page.locator("main")).not.toContainText("신라면 기준");
  const places = page.getByRole("dialog", { name: "방문 매장" });
  await tap("방문 매장 1곳");
  const place = places.getByRole("button", { name: /나의 단골집/ });
  await expect(place).toContainText("메뉴 2개");
  await place.click();
  await expect(places.locator(".gs-dish")).toHaveCount(2);
  await expect(places.getByRole("button", { name: /제육/ })).toContainText(
    "2회 방문",
  );
  await place.click();
  await expect(places.locator(".gs-dish")).toHaveCount(0);
  await tap("닫기");
  await tap("메뉴 2개");
  const menus = page.getByRole("dialog", { name: "메뉴", exact: true });
  await expect(menus.locator(".gs-dish")).toHaveCount(2);
  await menus.getByRole("button", { name: /된장찌개/ }).click();
  await expect(page.locator(".rv-menus [aria-pressed=true]")).toContainText(
    "된장찌개",
  );
  await tap("돌아가기");
  await expect(button(page, "더 맵게")).toHaveCount(0);
  await tap("프로필 메뉴");
  await tap("내 입맛 기준");
  await tap("더 맵게");
  await tap("더 짜게");
  await page.reload();
  await tap("프로필 메뉴");
  await expect(page.getByRole("dialog")).toContainText("더 맵게 · 더 짜게");
  await tap("내 입맛 기준");
  await expect(button(page, "더 맵게")).toHaveAttribute("aria-pressed", "true");
  await tap("닫기");
  for (const name of ["한입", "검색"]) {
    await tap(name);
    await tap("내 입맛 설정");
    await expect(button(page, "더 짜게")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await tap("닫기");
  }
});
test("distinct branches are isolated", () => {
  const item = { id: "a", place: "같은 이름" };
  expect(venueId(item)).not.toBe(venueId({ ...item, id: "b" }));
  expect(venueId({ ...item, point: [37, 127] })).not.toBe(
    venueId({ ...item, point: [37, 128] }),
  );
});

test("profile counts include quick ratings and exclude bookmarks", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  const venue = page.getByRole("article", { name: "땀땀" });
  await button(venue, "메뉴 저장").click();
  await tap("프로필");
  await tap("방문 매장 0곳");
  await expect(page.getByRole("dialog")).toContainText(
    "아직 기록한 매장이 없어요",
  );
  await tap("닫기");
  await tap("메뉴 0개");
  await tap("첫 식사 기록하기");
  await expect(page.getByLabel("식당 이름")).toBeVisible();
  await tap("돌아가기");
  await tap("홈");
  await button(venue, "먹어봤어요").click();
  await tap("비슷해요");
  await tap("네");
  await tap("내 평가 저장하고 비교");
  await tap("돌아가기");
  await tap("프로필");
  await tap("메뉴 1개");
  await expect(page.getByRole("dialog")).toContainText("매운 소곱창 쌀국수");
  await tap("닫기");
  await tap("방문 매장 1곳");
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("button", { name: /땀땀/ }).click();
  await sheet.getByRole("button", { name: /매운 소곱창/ }).click();
  await expect(button(page, "내 평가 비교")).toBeVisible();
});
