import { test, expect } from "@playwright/test";
import {
  button,
  testAccount,
  returningAccount,
  synced,
} from "./auth-helpers.js";
test.use({
  viewport: { width: 375, height: 812 },
  isMobile: true,
  hasTouch: true,
});
async function login(page, email = null) {
  await page.goto("/classic");
  if (!email) email = await testAccount(page, "미식가");
  else await returningAccount(page, email);
  await button(page, "닫기").click();
  await synced(page);
  return email;
}
async function create(page, dish) {
  await button(page, "글쓰기").click();
  await page.getByPlaceholder("식당 이름").fill("한옥");
  await page.getByPlaceholder("먹은 메뉴").fill(dish);
  await button(page, "기록 저장").click();
}
async function edit(page, dish) {
  await button(page, "내 식사").click();
  await button(page, "기록 수정").click();
  await page.getByPlaceholder("먹은 메뉴").fill(dish);
  await button(page, "수정 저장").click();
}
test("unsent meal survives reload and uploads once on reconnect", async ({
  page,
  browser,
  baseURL,
}) => {
  const email = await login(page);
  await page.route("**/api/meals/*", (route) => route.abort());
  await create(page, "대기중인 메뉴");
  await expect(page.locator('[data-sync-state="error"]')).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-sync-state="error"]')).toBeVisible();
  await expect(page.locator(".feed")).not.toContainText("대기중인 메뉴");
  await button(page, "내 식사").click();
  await expect(page.locator(".log")).toContainText("대기중인 메뉴");
  await page.unroute("**/api/meals/*");
  await button(page, "다시 시도").click();
  await synced(page);
  const other = await browser.newPage({ baseURL });
  try {
    await login(other, email);
    await button(other, "내 식사").click();
    await expect(other.locator(".log")).toHaveCount(1);
    await expect(other.locator(".log")).toContainText("대기중인 메뉴");
  } finally {
    await other.close();
  }
});
test("a stale draft never silently overwrites a newer meal on another device", async ({
  page,
  browser,
  baseURL,
}) => {
  const email = await login(page);
  await create(page, "수정 전");
  await synced(page);
  const second = await browser.newPage({
    baseURL,
    viewport: { width: 375, height: 812 },
  });
  try {
    await login(second, email);
    await button(second, "내 식사").click();
    await button(second, "기록 수정").click();
    await second.getByPlaceholder("먹은 메뉴").fill("두 번째 기기 메뉴");
    await edit(page, "먼저 저장한 메뉴");
    await synced(page);
    // Simulate a refresh while the old draft is still open.
    const refreshed = second.waitForResponse("**/api/journal");
    await second.evaluate(() => window.dispatchEvent(new Event("online")));
    await refreshed;
    await expect(second.locator(".log")).toContainText("먼저 저장한 메뉴");
    await button(second, "수정 저장").click();
    await expect(second.locator(".sync-choices")).toContainText(
      "먼저 저장한 메뉴",
    );
    await expect(second.locator(".sync-choices")).toContainText(
      "두 번째 기기 메뉴",
    );
    await second.getByRole("button", { name: /이 기기 기록 사용/ }).click();
    await synced(second);
    await page.reload();
    await synced(page);
    await button(page, "내 식사").click();
    await expect(page.locator(".log")).toContainText("두 번째 기기 메뉴");
  } finally {
    await second.close();
  }
});
test("old browser journal uploads timed activities once and keeps untimed samples local", async ({
  page,
}) => {
  await login(page);
  await create(page, "이전 계정");
  await synced(page);
  // A fresh signed-in browser with an old journal and no version metadata.
  await page.evaluate(async () => {
    const key = Object.keys(localStorage).find((k) =>
      k.startsWith("rawsensus:v1:"),
    );
    const legacy = {
      answers: {},
      history: [],
      polls: [{ time: Date.now(), q: 0, value: "라떼" }],
      comments: {
        old: [
          { text: "비공개" },
          { author: "나", text: "잘 먹었습니다", time: 1720000000000 },
          { author: "나", text: "잘 먹었습니다", time: 1720000000000 },
        ],
      },
      hearts: { old: true },
      saved: ["old"],
      shinPractice: {
        attempts: [
          {
            time: 1720000000000,
            values: [1, 2, 3, 4, 5],
            condition: "",
            note: "신라면 기억",
          },
        ],
      },
      meals: [
        {
          id: "old",
          time: Date.now(),
          place: "골목",
          dish: "수제비",
          note: "",
          scores: [null, null, null, null, null],
          likes: false,
        },
      ],
    };
    localStorage.setItem(key, JSON.stringify(legacy));
  });
  await page.reload();
  await synced(page);
  const fresh = page.waitForResponse("**/api/journal");
  await page.reload();
  const server = await (await fresh).json();
  expect(server.meals.find((m) => m.data.id === "old").data.dish).toEqual(
    "수제비",
  );
  expect(server.meals.find((m) => m.data.id === "old").version).toBe(1);
  expect(server.taste.data.polls[0].value).toBe("라떼");
  expect(JSON.stringify(server)).not.toContain("비공개");
  expect(server.activities).toHaveLength(5);
  expect(server.activities.every((row) => row.version === 1)).toBe(true);
  expect(
    server.activities.filter((row) => row.data.text === "잘 먹었습니다"),
  ).toHaveLength(2);
  expect(server.activities.map((row) => row.key)).toEqual(
    expect.arrayContaining([
      "heart:old",
      "bookmark:old",
      expect.stringMatching(/^attempt:shin:/),
    ]),
  );
  await synced(page);
  await expect(page.locator(".feed")).not.toContainText("수제비");
  await button(page, "내 식사").click();
  await expect(page.locator(".journal")).toContainText("수제비");
  await expect(page.locator(".stats")).toContainText("25 P");
});
