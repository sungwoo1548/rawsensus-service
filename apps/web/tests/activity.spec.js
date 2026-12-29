import { test, expect } from "@playwright/test";
import {
  button,
  returningAccount,
  synced,
  testAccount,
} from "./auth-helpers.js";

const viewport = { width: 375, height: 812 };
test.use({ viewport, isMobile: true, hasTouch: true });

async function login(page, email = null) {
  await page.goto("/");
  if (email) await returningAccount(page, email);
  else email = await testAccount(page, "라멘 기록가");
  await button(page, "닫기").click();
  await synced(page);
  return email;
}

const dish = "닭 육수 라멘 " + crypto.randomUUID().slice(0, 8);
const card = (page) => page.locator(".feed article").filter({ hasText: dish });
const heart = (page) => button(card(page), dish + " 좋아요");
const bookmark = (page) => button(card(page), dish + " 저장");
const comments = (page) => card(page).getByRole("button", { name: /^댓글/ });

async function comment(page, text) {
  await card(page).getByLabel("댓글", { exact: true }).fill(text);
  await button(card(page), "등록").click();
  await expect(card(page)).toContainText(text);
}

test("feed reactions can be undone elsewhere and independent comments merge after reconnect", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(60000);
  const email = await login(page);
  await button(page, "식사 기록").click();
  await page.getByPlaceholder("식당 이름").fill("작은 식당");
  await page.getByPlaceholder("먹은 메뉴").fill(dish);
  await page.getByRole("switch", { name: "피드에 공개" }).check();
  await button(page, "피드에 게시").click();
  await synced(page);
  await expect(card(page)).toContainText("익명");
  await heart(page).click();
  await bookmark(page).click();
  await comments(page).click();
  const first = "닭 육수의 단맛이 느껴져요.";
  await comment(page, first);
  await synced(page);

  const other = await browser.newPage({ baseURL, viewport });
  try {
    await login(other, email);
    await expect(heart(other)).toHaveAttribute("aria-pressed", "true");
    await expect(bookmark(other)).toHaveAttribute("aria-pressed", "true");
    await comments(other).click();
    await expect(card(other)).toContainText(first);

    // Both devices add a comment before either sees the other's addition.
    await page.route("**/api/activity", (route) => route.abort());
    const offline = "식으니 더 달아요.";
    const online = "면은 탱글해요.";
    await comment(page, offline);
    await expect(page.locator('[data-sync-state="error"]')).toBeVisible();
    await comment(other, online);
    await heart(other).click();
    await bookmark(other).click();
    await synced(other);

    await page.unroute("**/api/activity");
    for (const device of [page, other]) {
      await device.reload();
      await synced(device);
      await expect(heart(device)).toHaveAttribute("aria-pressed", "false");
      await expect(bookmark(device)).toHaveAttribute("aria-pressed", "false");
      await expect(comments(device)).toHaveText(/댓글\s*3$/);
      await comments(device).click();
      for (const text of [first, offline, online])
        await expect(card(device)).toContainText(text);
    }
    await button(page, "내 식사").click();
    await button(page, "기록 수정").click();
    await page.getByRole("switch", { name: "피드에 공개" }).uncheck();
    await button(page, "비공개로 저장").click();
    await synced(page);
  } finally {
    await other.close();
  }
});

async function openPractice(page, status) {
  await button(page, "내 식사").click();
  await button(page, "평가 연습하기").click();
  const shin = button(page.getByRole("dialog"), "신라면");
  await expect(shin).toHaveAttribute("data-status", status);
  await shin.click();
}

test("a second device resumes the draft and completion replaces it on the first device", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(60000);
  const email = await login(page);
  await openPractice(page, "new");
  for (const label of [
    "기본 조리",
    "국물 향 2",
    "맵기 3",
    "짠맛 4",
    "감칠맛 4",
    "면 탄력 5",
    "한 줄 쓰기",
  ])
    await button(page, label).click();
  const draft = "첫맛은 짭짤하고";
  await page.getByLabel("나의 시식 노트").fill(draft);
  await button(page, "닫기").click();
  await synced(page);

  const other = await browser.newPage({ baseURL, viewport });
  try {
    await login(other, email);
    await openPractice(other, "draft");
    const note = other.getByLabel("나의 시식 노트");
    await expect(note).toHaveValue(draft);
    await expect(other.locator(".my-sensations b")).toHaveText([
      "2",
      "3",
      "4",
      "4",
      "5",
    ]);
    const finished = draft + " 뒤에 매운맛이 남아요.";
    await note.fill(finished);
    await button(other, "평가 완료").click();
    await button(other, "완료").click();
    await synced(other);

    await page.reload();
    await synced(page);
    await button(page, "내 식사").click();
    await expect(page.locator(".stats")).toContainText("5 P");
    await openPractice(page, "done");
    const result = page.locator(".practice-result");
    await expect(result).toContainText("1회 완료");
    await expect(result).toContainText("기본 조리");
    await expect(result.locator(".my-review")).toHaveText(finished);
  } finally {
    await other.close();
  }
});
