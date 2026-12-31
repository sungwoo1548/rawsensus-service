import { test, expect } from "@playwright/test";
const url = "https://place.map.kakao.com/12345";
const image = "https://t1.kakaocdn.net/local/kakaomapPhoto/review/test.jpg";
const button = (page, name) => page.getByRole("button", { name, exact: true });
const card = (page) => page.locator(".map-import .place-card");

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
test.beforeEach(async ({ page }) => {
  await page.route("**/api/feed", (r) =>
    r.fulfill({ json: { posts: [], next: null } }),
  );
  await page.goto("/classic");
  await button(page, "글쓰기").click();
});

test("a map thumbnail appears on the private card without becoming a meal photograph", async ({
  page,
}) => {
  await page.route("**/api/map-link", (r) =>
    r.fulfill({
      json: { url, name: "숯불집", address: "서울 종로구 사직로 11", image },
    }),
  );
  await page.route(image, (r) =>
    r.fulfill({
      path: "public/1544025162-d76694265947.jpg",
      contentType: "image/jpeg",
    }),
  );
  const photoRequest = page.waitForRequest(image);
  await page.getByLabel("식당 이름").fill(url);
  expect((await photoRequest).headers()["referer"]).toBeUndefined();
  await expect(card(page)).toHaveAttribute("href", url);
  await expect(card(page).locator("img")).toBeVisible();
  await expect(card(page)).toContainText("서울 종로구 사직로 11");
  await expect(page.locator(".meal-photo img")).toHaveCount(0);
  await page.getByLabel("먹은 메뉴").fill("숯불 갈비");
  await button(page, "미리보기").click();
  await expect(page.locator(".note-proof .place-card img")).toBeVisible();
  await expect(page.locator(".note-proof .food")).toHaveCount(0);
  await button(page, "기록 저장").click();
  await expect(page.locator(".log")).toContainText("숯불집");
  const meal = await page.evaluate(
    () => JSON.parse(localStorage.getItem("wse1")).meals[0],
  );
  expect(meal.photoKey).toBeUndefined();
  expect(meal.mapInfo).toEqual({ url, address: "서울 종로구 사직로 11" });
  expect(JSON.stringify(meal)).not.toContain(image);
});

test("a missing external image falls back to the map pin without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.route("**/api/map-link", (r) =>
    r.fulfill({
      json: {
        url,
        name: "Cafe".repeat(20),
        address: "종로구".repeat(50),
        image,
      },
    }),
  );
  await page.route(image, (r) => r.abort());
  const failed = page.waitForEvent("requestfailed", (r) => r.url() === image);
  await page.getByLabel("식당 이름").fill(url);
  await failed;
  await expect(card(page).locator(".place-thumb svg")).toBeVisible();
  expect(
    await page
      .locator(".compose-scroll")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await button(page, "식당 정보 수정").click();
  await expect(page.getByLabel("주소", { exact: true })).toHaveValue(
    "종로구".repeat(50),
  );
  await button(page, "지도 연결 해제").click();
  await expect(card(page)).toHaveCount(0);
  await expect(page.getByLabel("식당 이름")).toHaveValue("Cafe".repeat(20));
});
