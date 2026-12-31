import { test, expect } from "@playwright/test";
import { button, openJournal } from "./guide-helpers.js";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
const key = "rawsensus:local-guide:v1";

async function start(page) {
  const requests = [];
  await page.route("**/api/**", (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.route("https://tiles.stadiamaps.com/**", (route) => route.abort());
  await page.goto("/");
  const first = page.locator(".sf-post .sf-name").first();
  await expect(first).toContainText("매운 소곱창 쌀국수");
  return async (name) => {
    await button(page, name).click();
    expect(requests).toEqual([]);
  };
}

test("map pins, filters, product preferences and bookmarks survive navigation", async ({
  page,
}) => {
  const tap = await start(page);
  await tap("검색");
  await page.getByLabel("메뉴 검색").fill("강남역");
  await tap("혼밥");
  await expect(page.locator(".gd-row")).toHaveCount(4);
  await tap("지도");
  await expect(page.locator(".wse-pin")).toHaveCount(2);
  await page.locator('[aria-label="정돈 강남점 선택"]').click();
  await tap("메뉴 저장");
  await tap("목록");
  await expect(page.getByLabel("메뉴 검색")).toHaveValue("강남역");
  await expect(page.locator(".gd-row[aria-current]")).toContainText("돈카츠");
  await tap("저장");
  await expect(page.locator(".gd-row")).toHaveCount(1);
  await tap("내 입맛 기준 바꾸기");
  await tap("더 맵게");
  await tap("내 기준에 맞는 메뉴 2개 보기");
  await expect(page.locator(".gd-row")).toHaveCount(2);
  await page.reload();
  await expect(button(page, "내 기준")).toHaveAttribute("aria-pressed", "true");
  await openJournal(page);
  await tap("지도 보기");
  await expect(page.locator(".wse-pin")).toHaveCount(1);
  await expect(page.locator(".gd-hero")).toContainText("돈카츠");
});

test("a different experience can still endorse an accurate tip and follow the author", async ({
  page,
}) => {
  const tap = await start(page);
  await button(
    page.getByRole("article", { name: "땀땀" }),
    "평가 근거",
  ).click();
  await expect(page.locator("dialog dt")).toHaveCount(5);
  await tap("직접 평가하기");
  await tap("덜 매워요");
  await tap("아니요");
  await page.locator("textarea").fill("숙주를 먼저 먹었어요");
  await tap("내 평가 저장하고 비교");
  await expect(page.locator(".gs-comparison")).toContainText("다수와 다르게");
  await tap("맛 설명이 정확해요");
  await tap("해솔의 기록");
  await expect(page.locator(".gs-stats b")).toHaveText(["0", "1", "0"]);
  await tap("팔로우");
  await tap("지도 보기");
  await expect(button(page, "해솔의 메뉴 필터 해제")).toBeVisible();
  await expect(page.locator(".wse-pin")).toHaveCount(3);
  await page.reload();
  await openJournal(page);
  await expect(page.locator("main")).toContainText("숙주를 먼저");
  await tap("프로필");
  await expect(button(page, "팔로우 1명")).toBeVisible();
  await tap("내 기록");
  await button(page, "지도 보기").click();
  await expect(page.locator(".wse-pin")).toHaveCount(1);
  await tap("내 평가 비교");
  await tap("맛 설명이 정확해요");
  await tap("해솔의 기록");
  await expect(page.locator(".gs-stats b")).toHaveText(["0", "0", "0"]);
});

test("full notes retain photos across edits, exclude sponsorship and never touch account data", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 630 });
  const tap = await start(page);
  await page.evaluate(() => localStorage.setItem("wse1", "legacy"));
  await tap("기록하기");
  await page.getByLabel("식당 이름").fill("작은 식당");
  await page.getByLabel("먹은 메뉴").fill("닭 국수");
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles("public/icon-192.png");
  await page.getByLabel("첫입과 주문 팁").fill("파를 더 넣어요.");
  await page.getByLabel("익숙한 맛과 비교", { exact: true }).click();
  await tap("비슷해요");
  await page.getByLabel("다섯 가지 평가 기준", { exact: true }).click();
  await page.getByLabel("재료 상태").fill("파가 아삭해요");
  await tap("시식 기록 저장");
  await expect(page.locator(".gd-hero")).toContainText("나만 보기");
  await page.reload();
  await expect(page.locator(".gd-hero img")).toHaveAttribute(
    "src",
    /^data:image/,
  );
  await tap("평가 근거");
  await expect(page.locator("dialog")).toContainText("파가 아삭해요");
  await button(page.getByRole("dialog"), "기록 수정").click();
  await page.getByRole("checkbox").check();
  await tap("공개 미리보기");
  await tap("수정 내용 저장");
  await expect(page.locator(".gd-fit").first()).toContainText("집계 제외");
  await tap("검색");
  await tap("내 기준");
  await expect(page.locator(".gd-page")).not.toContainText("작은 식당");
  await openJournal(page);
  await tap("닭 국수 삭제");
  await tap("기록 삭제");
  const state = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    key,
  );
  expect(state.entries).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem("wse1"))).toBe(
    "legacy",
  );
});

test("a visit and its expanded tasting note share a pin and keep the private comment separate", async ({
  page,
}) => {
  const tap = await start(page);
  await button(
    page.getByRole("article", { name: "정돈 강남점" }),
    "먹어봤어요",
  ).click();
  await tap("더 짜요");
  await tap("네");
  await page.locator("textarea").fill("개인 메모");
  await tap("내 평가 저장하고 비교");
  await tap("자세한 시식 노트 쓰기");
  await expect(page.getByLabel("첫입과 주문 팁")).toHaveValue("");
  await page.getByLabel("익숙한 맛과 비교", { exact: true }).click();
  await expect(button(page, "더 짜요")).toHaveAttribute("aria-pressed", "true");
  await tap("시식 기록 저장");
  await tap("지도");
  await expect(page.locator(".wse-pin")).toHaveCount(3);
  await expect(page.locator(".rv-menus button")).toHaveCount(3);
  await tap("스페셜 등심 돈카츠 · 해솔");
  await expect(button(page, "내 평가 비교")).toBeVisible();
});

test("local reset clears only the guide and keeps the browser's original journal", async ({
  page,
}) => {
  const tap = await start(page);
  await button(
    page.getByRole("article", { name: "땀땀" }),
    "메뉴 저장",
  ).click();
  await tap("프로필");
  await tap("평가 연습");
  await expect(button(page, "신라면")).toBeVisible();
  await tap("닫기");
  await tap("프로필 메뉴");
  await tap("로컬 데이터 관리");
  await tap("체험 데이터 초기화");
  await tap("체험 데이터 초기화");
  await expect(
    button(page.getByRole("article", { name: "땀땀" }), "메뉴 저장"),
  ).toHaveAttribute("aria-pressed", "false");
});

test("reusing a restaurant pin requires tapping the suggested address", async ({
  page,
}) => {
  const tap = await start(page);
  await tap("기록하기");
  await page.getByLabel("식당 이름").fill("땀땀");
  await tap("서울 강남구 강남대로98길 12-5");
  await page.getByLabel("먹은 메뉴").fill("양지 쌀국수");
  await tap("시식 기록 저장");
  await openJournal(page);
  await tap("지도 보기");
  await expect(page.locator(".wse-pin")).toHaveCount(1);
  await expect(page.locator(".rv-menus [aria-pressed=true]")).toContainText(
    "양지 쌀국수",
  );
});
