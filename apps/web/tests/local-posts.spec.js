import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

const meals = [
  ["정돈 강남점", "스페셜 등심 돈카츠"],
  ["땀땀", "매운 소곱창 쌀국수"],
  ["강남교자 본점", "교자만두"],
];

async function checkMap(page) {
  await expect(page.locator(".wse-pin")).toHaveCount(3);
  for (const [place] of meals) {
    await expect(button(page, place + " 선택")).toBeVisible();
  }
}

test("three local posts share the feed, both maps and journal without writing to the real journal or API", async ({
  page,
}) => {
  const writes = [];
  await page.route("**/api/**", (route) => {
    const request = route.request();
    if (request.method() !== "GET") writes.push(request.url());
    if (request.method() === "GET" && request.url().endsWith("/api/feed"))
      return route.fulfill({ json: { posts: [], next: null } });
    return route.abort();
  });
  await page.route("https://tiles.stadiamaps.com/**", (r) => r.abort());
  const journal = () => page.evaluate(() => localStorage.getItem("wse1"));
  const tap = (name) => button(page, name).click();
  const feed = page.locator(".feed article");
  const logs = page.locator(".log");
  const pork = feed.filter({ hasText: meals[0][0] });
  const original = "고기에서 느낀 은은한 단맛";
  const revised = "끝에 남는 빵가루의 고소함";
  await page.goto("/classic");
  await tap("내 식사");
  const before = await journal();
  await page.getByRole("button", { name: /정돈 강남점.*시식 연습/ }).click();
  await tap("단맛");
  await page.getByLabel("추가 메모").fill(original);
  await tap("내 식사에 저장");
  await tap("3곳을 내 게시물로 미리보기");
  await expect(feed).toHaveCount(3);
  for (const [place, dish] of meals) {
    const post = feed.filter({ hasText: place });
    await expect(post).toContainText("내 글");
    const photo = post.getByRole("img", { name: dish, exact: true });
    await photo.scrollIntoViewIfNeeded();
    await expect
      .poll(() => photo.evaluate((img) => img.naturalWidth))
      .toBeGreaterThan(0);
  }
  await expect(pork).toContainText("단맛");
  await expect(pork).toContainText(original);
  const like = button(pork, meals[0][1] + " 좋아요");
  const bookmark = button(pork, meals[0][1] + " 저장");
  await like.click();
  await bookmark.click();
  await button(pork, "댓글").click();
  await pork.getByLabel("댓글").fill("다음엔 소금만 살짝");
  await button(pork, "등록").click();
  await expect(pork).toContainText("다음엔 소금만 살짝");
  await button(pork, "수정").click();
  await expect(page.getByLabel("추가 메모")).toHaveValue(original);
  await page.getByLabel("추가 메모").fill(revised);
  await tap("수정 저장");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await journal()).toBe(before);

  await page.reload();
  await tap("피드");
  await expect(feed).toHaveCount(3);
  await expect(pork).toContainText(revised);
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");
  await button(pork, "댓글 1").click();
  await expect(pork).toContainText("다음엔 소금만 살짝");
  await tap("지도");
  await checkMap(page);
  await tap("정돈 강남점 선택");
  await expect(page.locator(".map-selection")).toContainText(meals[0][1]);
  await tap("내 식사");
  await expect(page.locator(".stats")).toContainText("식사 3회");
  await expect(logs).toHaveCount(3);
  for (const [place, dish] of meals)
    await expect(logs.filter({ hasText: place })).toContainText(dish);
  await expect(logs.filter({ hasText: meals[0][0] })).toContainText(revised);
  await expect(page.locator(".my-place-head")).toHaveCount(3);
  await tap("지도 보기");
  await checkMap(page);
  await tap("목록 보기");
  await tap("로컬 게시물 숨기기");
  await tap("내 식사");
  await expect(page.locator(".stats")).toContainText("식사 0회");
  await expect(logs).toHaveCount(0);
  const saved = page.getByRole("region", { name: "저장한 식당" });
  await expect(saved.locator(".my-place-head")).toHaveCount(1);
  await saved.getByRole("button", { name: /정돈 강남점/ }).click();
  await expect(saved).toContainText(original);
  await tap("지도");
  await expect(page.locator(".wse-pin")).toHaveCount(1);
  await expect(button(page, "정돈 강남점 선택")).toBeVisible();
  await tap("피드");
  await expect(feed).toHaveCount(0);
  expect(await journal()).toBe(before);
  expect(writes).toEqual([]);
});

test("a signed-in preview stays separate from real meals, sync and other accounts", async ({
  page,
}) => {
  let account = "one";
  const writes = [];
  const meal = {
    id: "private-existing",
    place: "기존 식당",
    dish: "기존 비공개 메뉴",
    scores: [],
    time: 1,
    photoKey: null,
    note: "내 원본",
  };
  await page.route("**/src/features/auth/googleAuth.js*", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `export function observeUser(show){show({uid:"${account}", displayName:"기록가", getIdToken:async () => "local-test"})}`,
    }),
  );
  await page.route("**/api/**", (r) => {
    const req = r.request();
    if (req.method() !== "GET") writes.push(req.url());
    if (req.url().endsWith("/api/feed"))
      return r.fulfill({ json: { posts: [], next: null } });
    if (req.url().endsWith("/api/journal"))
      return r.fulfill({
        json: { meals: account === "one" ? [{ data: meal, version: 1 }] : [] },
      });
    return r.abort();
  });
  const tap = (name) => button(page, name).click();
  const synced = () => expect(page.getByText("서버와 동기화됨")).toBeVisible();
  const journal = () =>
    page.evaluate(() => localStorage.getItem("rawsensus:v1:one"));
  const posts = page.locator(".feed article");
  await page.goto("/classic");
  await synced();
  await tap("내 식사");
  await expect(page.locator(".log")).toHaveCount(1);
  const before = await journal();
  await tap("3곳을 내 게시물로 미리보기");
  await expect(posts).toHaveCount(3);
  await expect(page.locator(".feed")).not.toContainText(meal.note);
  const pho = posts.filter({ hasText: "땀땀" });
  await button(pho, meals[1][1] + " 저장").click();
  await button(pho, meals[1][1] + " 좋아요").click();
  await button(pho, "수정").click();
  await expect(page.getByRole("radio", { name: "피드 공개" })).toHaveCount(0);
  await page.getByLabel("추가 메모").fill("나만의 수정");
  await tap("수정 저장");
  await expect(pho).toContainText("나만의 수정");
  await tap("내 식사");
  await expect(page.locator(".stats")).toContainText("식사 4회");
  await page
    .locator(".log")
    .filter({ hasText: "땀땀" })
    .getByLabel("댓글")
    .fill("테스트 댓글");
  await button(
    page.locator(".log").filter({ hasText: "땀땀" }),
    "등록",
  ).click();
  await page.reload();
  await synced();
  await expect(pho).toContainText("나만의 수정");
  await button(pho, "댓글 1").click();
  await expect(pho).toContainText("테스트 댓글");
  expect(await journal()).toBe(before);
  account = "two";
  await page.reload();
  await synced();
  await expect(posts).toHaveCount(0);
  await tap("내 식사");
  await expect(page.locator(".stats")).toContainText("식사 0회");
  expect(writes).toEqual([]);
});
