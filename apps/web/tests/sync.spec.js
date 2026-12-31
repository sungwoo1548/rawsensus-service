import { test, expect } from "@playwright/test";
import {
  button,
  returningAccount,
  synced,
  testAccount,
} from "./auth-helpers.js";

test.use({
  viewport: { width: 375, height: 812 },
  isMobile: true,
  hasTouch: true,
});

const dish = "깻잎 들깨 칼국수";
const tasteChoices = ["신라면 정도", "포카칩보다 더 짭짤하게"];

async function addMeal(page) {
  await button(page, "글쓰기").click();
  await page
    .getByPlaceholder("식당 이름")
    .fill("https://map.kakao.com/link/map/연남동%20테스트%20식당,37.5,127");
  await button(page, "식당 정보 수정").click();
  await page.getByLabel("주소", { exact: true }).fill("서울 마포구 연남로 10");
  await button(page, "식당 정보 수정 완료").click();
  await page.getByPlaceholder("먹은 메뉴").fill(dish);
  await page
    .getByLabel("식사 사진 선택")
    .setInputFiles("public/1476224203421-9ac39bcb3327.jpg");
  await expect(page.locator(".meal-photo img")).toBeVisible();
  await page.getByLabel("이 집을 기억할 한마디").fill("한 그릇 가득 깻잎 숲");
  await button(page, "향과 재료").click();
  await page.getByRole("tab", { name: "풀·향신료" }).click();
  await button(page, "깻잎").click();
  await page.locator("summary").click();
  await button(page, "조리4").click();
  await button(page, "기록 저장").click();
  await expect(page.locator(".log")).toContainText(dish);
  await synced(page);
}

async function chooseTaste(page) {
  for (const choice of [
    "취향",
    "이 정도로",
    "다음 · 단맛",
    "건너뛰기",
    "더 짭짤하게",
    "내 입맛 보기",
  ]) {
    await button(page, choice).click();
  }
  await expect(page.locator(".bench-results b")).toHaveText(tasteChoices);
  await synced(page);
}

test("a guest cannot fetch the private journal API", async ({ request }) => {
  const response = await request.get("/api/journal");
  expect(response.status()).toBe(401);
});

test("older Worker keeps the address in this browser and only syncs the restaurant name", async ({
  page,
}) => {
  await page.route("**/api/journal", async (route) => {
    const response = await route.fetch();
    const headers = response.headers();
    delete headers["x-meal-map"];
    delete headers["x-meal-tasting"];
    await route.fulfill({
      status: response.status(),
      headers,
      body: await response.body(),
    });
  });
  await page.goto("/classic");
  await testAccount(page, "지도 기록가");
  await button(page, "닫기").click();
  await synced(page);
  const upload = page.waitForRequest(
    (r) => r.method() === "PUT" && r.url().includes("/api/meals/"),
  );
  await addMeal(page);
  expect((await upload).postDataBuffer().toString()).not.toContain("mapInfo");
  expect((await upload).postDataBuffer().toString()).not.toContain("tasting");
  await page.reload();
  await synced(page);
  await button(page, "내 식사").click();
  await expect(page.locator(".log")).toContainText("서울 마포구 연남로 10");
  await expect(page.locator(".log")).toContainText("한 그릇 가득 깻잎 숲");
});

test("a clean second device restores the meal, photo, score and taste only for the original Google account", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(60000);
  await page.goto("/classic");
  const email = await testAccount(page, "한 끼 기록가");
  await button(page, "닫기").click();
  await synced(page);
  await addMeal(page);
  await chooseTaste(page);

  // A new context starts with its own Firebase session, localStorage and IndexedDB.
  const tablet = await browser.newContext({
    baseURL,
    viewport: { width: 820, height: 1180 },
  });
  try {
    const second = await tablet.newPage();
    await second.goto("/classic");
    await expect(second.locator(".feed")).not.toContainText(dish);
    await returningAccount(second, email);
    await button(second, "닫기").click();
    await synced(second);
    await button(second, "내 식사").click();
    const log = second.locator(".log");
    await expect(log).toHaveCount(1);
    await expect(log).toContainText(dish);
    await expect(
      log.getByRole("link", { name: "서울 마포구 연남로 10" }),
    ).toHaveAttribute("href", /^https:\/\/map\.kakao\.com\/link\/map\//);
    await expect(log).toContainText("조리 4");
    await expect(log).toContainText("한 그릇 가득 깻잎 숲");
    await expect(log.locator(".tasting-summary dd")).toHaveText("깻잎");
    const photo = log.getByRole("img", { name: dish, exact: true });
    await expect(photo).toBeVisible();
    await expect
      .poll(() => photo.evaluate((img) => img.naturalWidth))
      .toBeGreaterThan(0);
    await button(second, "지도 보기").click();
    await expect(button(second, "연남동 테스트 식당 선택")).toBeVisible();
    await expect(second.locator(".map-selection")).toContainText(dish);
    await button(second, "취향").click();
    await expect(second.locator(".bench-results b")).toHaveText(tasteChoices);

    await button(second, "내 계정").click();
    await button(second, "로그아웃").click();
    await expect(button(second, "로그인")).toBeVisible();
    await testAccount(second, "다른 기록가");
    await button(second, "닫기").click();
    await synced(second);
    await button(second, "내 식사").click();
    await expect(second.locator(".first")).toBeVisible();
    await expect(second.locator(".log")).toHaveCount(0);
    await button(second, "지도").click();
    await expect(second.locator(".empty-places")).toBeVisible();
    await expect(second.locator(".wse-pin")).toHaveCount(0);
    await button(second, "취향").click();
    await expect(second.locator(".taste-hero")).toContainText("맵기");
    await expect(second.locator(".intensity[aria-pressed=true]")).toHaveCount(
      0,
    );
  } finally {
    await tablet.close();
  }
});
