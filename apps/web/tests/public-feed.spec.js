import { test, expect } from "@playwright/test";
import {
  button,
  synced,
  testAccount,
  returningAccount,
} from "./auth-helpers.js";

const viewport = { width: 375, height: 812 };
test.use({ viewport, isMobile: true, hasTouch: true });

async function login(page, name) {
  await testAccount(page, name);
  await button(page, "닫기").click();
  await synced(page);
}

async function edit(page) {
  await button(page, "내 식사").click();
  await button(page, "기록 수정").click();
}

async function save(page, action) {
  const write = page.waitForResponse(
    (r) => r.request().method() === "PUT" && r.url().includes("/api/meals/"),
  );
  await button(page, action).click();
  expect((await write).status()).toBe(200);
  await synced(page);
}

async function readFeed(page) {
  const loaded = page.waitForResponse(
    (r) => new URL(r.url()).pathname === "/api/feed",
  );
  await page.goto("/classic");
  const response = await loaded;
  expect(response.status()).toBe(200);
  return (await response.json()).posts;
}

test("only deliberate posts reach guests and other accounts, and reverting to private revokes the photo", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(60000);
  const dish = "메밀국수 " + crypto.randomUUID().slice(0, 8);
  const ownerName = "개인 계정 이름";
  const nickname = "국수산책";
  const visibility = page.getByRole("radio", { name: "피드 공개" });
  const post = (p) => p.locator(".feed article").filter({ hasText: dish });
  await page.goto("/classic");
  await login(page, ownerName);
  await button(page, "글쓰기").click();
  await expect(visibility).not.toBeChecked();
  await page
    .getByPlaceholder("식당 이름")
    .fill("https://map.kakao.com/link/map/동네%20제면소,37.5,127");
  await button(page, "식당 정보 수정").click();
  await page.getByLabel("주소", { exact: true }).fill("서울 종로구 사직로 123");
  await button(page, "식당 정보 수정 완료").click();
  await page.getByPlaceholder("먹은 메뉴").fill(dish);
  await page.getByLabel("추가 메모").fill("메밀 향이 은은해요.");
  await page.getByLabel("이 집을 기억할 한마디").fill("면 한 가닥에 담긴 가을");
  await button(page, "감칠맛").click();
  await button(page, "다시마").click();
  await page
    .getByLabel("식사 사진 선택")
    .setInputFiles("public/1476224203421-9ac39bcb3327.jpg");
  await expect(page.locator(".meal-photo img")).toBeVisible();
  await save(page, "기록 저장");
  await expect(page.locator(".log")).toContainText(dish);

  const viewer = await browser.newPage({ baseURL, viewport });
  try {
    const initial = await readFeed(viewer);
    expect(initial.some((p) => p.dish === dish)).toBe(false);
    await expect(post(viewer)).toHaveCount(0);

    await edit(page);
    await expect(visibility).not.toBeChecked();
    await visibility.check();
    const proof = page.getByRole("region", { name: "시식 노트 미리보기" });
    await button(page, "미리보기").click();
    await expect(proof).toContainText("익명");
    await expect(proof).toContainText("면 한 가닥에 담긴 가을");
    await expect(proof).not.toContainText(ownerName);
    await button(page, "계속 쓰기").click();
    await page.getByLabel("공개 닉네임").fill(nickname);
    await button(page, "미리보기").click();
    await expect(proof).toContainText(nickname);
    await expect(proof).not.toContainText(ownerName);
    await expect(proof).not.toContainText("사직로 123");
    await expect(proof.getByRole("link")).toHaveCount(0);
    await expect(proof.getByRole("img", { name: dish })).toBeVisible();
    await save(page, "피드에 게시");
    await expect(post(page)).toContainText(dish);

    const published = (await readFeed(viewer)).find((p) => p.dish === dish);
    expect(published.author).toBe(nickname);
    await expect(post(viewer)).toContainText(nickname);
    await expect(post(viewer)).not.toContainText("사직로 123");
    await expect(post(viewer)).not.toContainText(ownerName);
    await expect(post(viewer)).toContainText("메밀 향이 은은해요.");
    await expect(post(viewer)).toContainText("면 한 가닥에 담긴 가을");
    await expect(post(viewer)).toContainText("다시마 같은 감칠맛");
    const photo = post(viewer).getByRole("img", { name: dish });
    await expect
      .poll(() => photo.evaluate((el) => el.naturalWidth))
      .toBeGreaterThan(0);

    await login(viewer, "다른 계정");
    await expect(post(viewer)).toContainText(nickname);
    await expect(post(viewer).locator(".edit-btn")).toHaveCount(0);
    await button(viewer, "내 식사").click();
    await expect(viewer.locator(".log")).toHaveCount(0);

    await edit(page);
    await expect(visibility).toBeChecked();
    await page.getByLabel("추가 메모").fill("마지막 한 입이 고소해요.");
    await save(page, "게시글 수정");
    const revised = (await readFeed(viewer)).find((p) => p.id === published.id);
    await expect(post(viewer)).toHaveCount(1);
    await expect(post(viewer)).toContainText("마지막 한 입이 고소해요.");
    const url = new URL(revised.img, viewer.url()).href;
    expect((await viewer.request.get(url)).status()).toBe(200);

    await edit(page);
    await page.getByRole("radio", { name: "나만 보기" }).check();
    await save(page, "비공개로 저장");
    const after = await readFeed(viewer);
    expect(after.some((p) => p.dish === dish)).toBe(false);
    await expect(post(viewer)).toHaveCount(0);
    expect((await viewer.request.get(url)).status()).toBe(404);
    await button(page, "내 식사").click();
    await expect(page.locator(".log")).toContainText(dish);
    await expect(page.locator(".log")).toContainText(
      "마지막 한 입이 고소해요.",
    );
  } finally {
    await viewer.close();
  }
});

test("a stale editor cannot silently republish a meal hidden on another device", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(45000);
  await page.goto("/classic");
  const email = await testAccount(page, "기록가");
  await button(page, "닫기").click();
  await synced(page);
  const dish = "비공개 전환 " + crypto.randomUUID().slice(0, 8);
  await button(page, "글쓰기").click();
  await page.getByPlaceholder("식당 이름").fill("서울");
  await page.getByPlaceholder("먹은 메뉴").fill(dish);
  await page.getByRole("radio", { name: "피드 공개" }).check();
  await save(page, "피드에 게시");
  const post = page.locator(".feed article").filter({ hasText: dish });
  await expect(post).toContainText("내 글");
  const other = await browser.newPage({ baseURL, viewport });
  try {
    await other.goto("/classic");
    await returningAccount(other, email);
    await button(other, "닫기").click();
    await synced(other);
    await edit(other);
    await other.getByLabel("추가 메모").fill("수정 중인 메모");
    await button(post, "수정").click();
    await page.getByRole("radio", { name: "나만 보기" }).check();
    await save(page, "비공개로 저장");
    const refresh = other.waitForResponse("**/api/journal");
    await other.evaluate(() => window.dispatchEvent(new Event("online")));
    await refresh;
    await expect(other.locator(".meal-visibility")).toContainText("나만 보기");
    await button(other, "게시글 수정").click();
    const choices = other.locator(".sync-choices");
    await expect(choices).toContainText("전체 공개");
    await expect(choices).toContainText("나만 보기");
    await choices.getByRole("button", { name: /서버 기록 사용/ }).click();
    await synced(other);
    expect((await readFeed(page)).some((p) => p.dish === dish)).toBe(false);
  } finally {
    await other.close();
  }
});
