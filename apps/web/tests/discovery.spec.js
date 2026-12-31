import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

async function mock(page, posts = []) {
  const writes = [];
  await page.route("**/api/**", (route) => {
    const req = route.request();
    if (req.method() !== "GET") writes.push(req.url());
    if (req.method() === "GET" && req.url().endsWith("/api/feed"))
      return route.fulfill({ json: { posts, next: null } });
    return route.abort();
  });
  await page.route("https://tiles.stadiamaps.com/**", (route) => route.abort());
  return writes;
}

test("five home experiences use the same local meals without publishing", async ({
  page,
}) => {
  const writes = await mock(page);
  const tap = (name) => button(page, name).click();
  const sheet = page.getByRole("dialog");
  await page.goto("/?look=1");
  const select = async (n) => {
    await page
      .locator(".version-bar button")
      .nth(n - 1)
      .click();
    await expect(page).toHaveURL(new RegExp("look=" + n + "$"));
  };
  await expect(page.locator(".post")).toHaveCount(3);
  await page.locator(".area-link").first().click();
  await expect(sheet.locator(".discover-list button")).toHaveCount(3);
  await sheet.locator(".discover-list button").last().click();
  await expect(page.locator(".post").last()).toBeFocused();
  await tap("피드 검색");
  await page.getByLabel("피드 검색어").fill("강남역 소곱창");
  await expect(page.locator(".post")).toHaveCount(1);
  await expect(page.locator(".post")).toContainText("땀땀");
  await select(2);
  const pin = page.locator('.atlas .wse-pin[aria-pressed="true"]');
  await expect(pin).toHaveText("정돈 강남점");
  await tap("다음 식당");
  await expect(pin).toHaveText("땀땀");
  await tap("강남교자 본점 선택");
  await expect(pin).toHaveText("강남교자 본점");
  await page.locator(".atlas-read").last().click();
  await expect(sheet).toContainText("교자만두");
  await button(sheet, "교자만두 저장").click();
  await tap("닫기");
  await select(3);
  const album = page.locator(".album-open");
  await expect(album).toHaveCount(3);
  await expect(button(page, "교자만두 저장")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await tap("표지 넘기기");
  await expect(album.first()).toContainText("땀땀");
  await album.first().click();
  await expect(sheet).toContainText("매운 소곱창 쌀국수");
  await tap("닫기");
  await select(4);
  await tap("쫀득함");
  await expect(page.locator(".palate-name")).toContainText("쌀국수");
  await page.getByRole("button", { name: /다음 메뉴/ }).click();
  await expect(page.locator(".palate-name")).toContainText("교자만두");
  await tap("재료");
  await tap("부추");
  await page.locator(".palate-dish").click();
  await expect(sheet).toContainText("강남교자 본점");
  await tap("닫기");
  await select(5);
  await tap("어떻게 먹어?");
  await expect(page.getByRole("log")).toContainText("등심 양 끝");
  await tap("어떤 재료가 떠올라?");
  await expect(page.getByRole("log")).toContainText("구운 빵가루");
  await tap("다른 메뉴");
  await expect(page.getByRole("log")).toContainText("땀땀");
  await expect(page.getByRole("log")).not.toContainText("구운 빵가루");
  await page.locator(".talk-link").click();
  await button(sheet, "시식 노트").click();
  await expect(sheet.locator(".post-notes")).toBeVisible();
  await tap("닫기");
  await page.reload();
  await expect(page.locator(".talk")).toBeVisible();
  await select(1);
  await tap("저장");
  await expect(page.locator(".post")).toHaveCount(1);
  await expect(page.locator(".post")).toContainText("교자만두");
  await page.goto("/classic");
  await expect(page.locator(".welcome")).toBeVisible();
  await expect(page.locator(".version-bar")).toHaveCount(0);
  expect(writes).toEqual([]);
});

test("public no-photo stories connect only matching published tips", async ({
  page,
}) => {
  const sample = {
    author: "다정",
    time: Date.now(),
    place: "새 식당",
    dish: "들깨국수",
    scores: [],
    tasting: { ingredient: "들깨, 부추" },
  };
  const posts = [
    { ...sample, id: "first", note: "반은 양념 없이 #강남역" },
    { ...sample, id: "second", note: "마지막에 김치랑 #강남역" },
    { ...sample, id: "third", note: "다른 동네에서 #잠실역" },
  ];
  await mock(page, posts);
  await page.goto("/classic");
  const card = page.locator(".post").first();
  await expect(card.locator(".story-cover.no-photo")).toBeVisible();
  await card.locator(".other-take").click();
  await expect(page.locator(".discover-list button")).toHaveCount(2);
  await expect(page.locator(".discover-list")).not.toContainText("다른 동네");
  await button(page, "닫기").click();
  await button(card, "들깨").click();
  await expect(page.locator(".discover-list button")).toHaveCount(3);
});

for (const width of [320, 1280]) {
  test("all five home layouts fit " + width, async ({ page }) => {
    await mock(page);
    await page.setViewportSize({ width, height: width === 320 ? 620 : 900 });
    await page.goto("/?look=3");
    const buttons = page.locator(".version-bar button");
    for (const [i, selector] of [
      ".post",
      ".atlas",
      ".album",
      ".palate",
      ".talk",
    ].entries()) {
      await buttons.nth(i).click();
      await expect(page.locator(selector).first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        selector,
      ).toBeLessThanOrEqual(width);
    }
  });
}
