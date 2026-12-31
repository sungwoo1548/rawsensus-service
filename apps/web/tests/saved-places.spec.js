import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

test.use({
  viewport: { width: 320, height: 640 },
  isMobile: true,
  hasTouch: true,
});
const journal = (page) => page.getByRole("region", { name: "저장한 식당" });
const start = async (page) => {
  await page.route("**/api/**", (r) =>
    r.request().url().endsWith("/api/feed")
      ? r.fulfill({ json: { posts: [], next: null } })
      : r.abort(),
  );
  await page.goto("/classic");
};

test("personal journal groups repeat visits and keeps private notes out of the public feed", async ({
  page,
}) => {
  await start(page);
  const tap = (name) => button(page, name).click();
  for (const dish of ["소바", "등심 돈카츠"]) {
    await tap("글쓰기");
    await page.getByLabel("식당 이름").fill("내가 간 식당");
    await page.getByLabel("먹은 메뉴").fill(dish);
    await page.getByLabel("추가 메모").fill("개인 메모 " + dish);
    await tap("기록 저장");
  }
  await tap("내 식사");
  const mine = journal(page);
  await expect(mine).toContainText("1곳");
  const place = mine.getByRole("button", { name: /내가 간 식당/ });
  await expect(place).toBeInViewport();
  await place.click();
  await expect(mine).toContainText("개인 메모 소바");
  await expect(mine).toContainText("개인 메모 등심 돈카츠");
  await expect(mine.locator(".meal-visibility")).toHaveCount(2);
  await mine.getByRole("button", { name: "기록 수정" }).first().click();
  await page.getByLabel("먹은 메뉴").fill("냉모밀");
  await tap("수정 저장");
  await tap("내 식사");
  await expect(mine).toContainText("냉모밀");
  await expect(mine.locator(".my-place-head")).not.toContainText("등심 돈카츠");
  await tap("피드");
  await expect(page.locator(".feed")).not.toContainText("개인 메모");
  await page.goto("/#journal");
  await expect(mine).toContainText("내가 간 식당");
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 320);
});

test("saved feed posts survive pagination and are removed from the journal when unbookmarked or made private", async ({
  page,
}) => {
  const post = {
    id: "post-chosen",
    place: "주방",
    dish: "이달의 코스",
    scores: [],
    time: Date.now(),
    note: "저장한 식사",
    author: "기록가",
  };
  let visible = true;
  await page.route("**/api/feed**", (r) => {
    const pageTwo = r.request().url().includes("cursor=older");
    return r.fulfill({
      json: pageTwo
        ? { posts: visible ? [post] : [], next: null }
        : { posts: [], next: "older" },
    });
  });
  await page.goto("/classic");
  await button(page, "이전 게시물에서 더 찾기").click();
  await button(page, "이달의 코스 저장").click();
  await button(page, "내 식사").click();
  const mine = journal(page);
  const card = mine.getByRole("button", { name: /주방/ });
  await card.click();
  await expect(mine).toContainText("저장한 식사");
  await button(mine, "이달의 코스 저장").click();
  await expect(card).toHaveCount(0);
  await button(page, "피드").click();
  await button(page, "이전 게시물에서 더 찾기").click();
  await button(page, "이달의 코스 저장").click();
  visible = false;
  await button(page, "내 식사").click();
  await expect(mine.getByText(/식당별로 모여요/)).toBeVisible();
  await expect(mine).not.toContainText("저장한 식사");
});

test("practice can be resumed from journal and explicitly saved to this browser only", async ({
  page,
}) => {
  const writes = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/") && r.method() !== "GET") writes.push(r.url());
  });
  await start(page);
  const tap = (name) => button(page, name).click();
  const mine = journal(page);
  await tap("내 식사");
  await page.getByRole("button", { name: /정돈 강남점.*시식 연습/ }).click();
  await tap("단맛");
  await tap("닫기");
  await tap("내 식사");
  await mine.getByRole("button", { name: /정돈 강남점.*이어서 쓰기/ }).click();
  await expect(button(page, "단맛")).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("추가 메모").fill("로컬 테스트");
  await tap("미리보기");
  await tap("내 식사에 저장");
  await expect(mine).toContainText("정돈 강남점");
  await expect(mine).toContainText("1곳");
  await page.reload();
  await tap("내 식사");
  await mine.getByRole("button", { name: /정돈 강남점/ }).click();
  await expect(mine).toContainText("로컬 테스트");
  await expect(mine).toContainText("단맛");
  await tap("연습 기록 수정");
  await expect(page.getByLabel("추가 메모")).toHaveValue("로컬 테스트");
  await page.getByLabel("추가 메모").fill("연습 수정");
  await tap("내 식사에 저장");
  await expect(mine).toContainText("연습 수정");
  await expect(mine).toContainText("1곳");
  await tap("지도 보기");
  await expect(button(page, "정돈 강남점 선택")).toBeVisible();
  await expect(page.locator(".wse-pin")).toHaveCount(1);
  await expect(page.locator(".map-selection")).toContainText(
    "강남대로110길 19-1",
  );
  await tap("내 식사");
  await expect(page.locator(".log")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("wse1"))).toBeNull();
  expect(writes).toEqual([]);
});
