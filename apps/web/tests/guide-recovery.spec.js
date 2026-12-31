import { test, expect } from "@playwright/test";
import { testAccount, returningAccount } from "./auth-helpers.js";
import { button, enterPrices, openJournal } from "./guide-helpers.js";

const tap = (page, name) => button(page, name).click();
async function closeAfterSync(page) {
  const dialog = page.getByRole("dialog", { name: "내 계정" });
  await expect(dialog).toContainText("서버에 저장됨");
  await tap(dialog, "닫기");
}
async function save(page, action) {
  const response = page.waitForResponse(
    (r) => r.url().endsWith("/api/guide") && r.request().method() === "PUT",
  );
  await action();
  expect((await response).status()).toBe(200);
}

test("offline visits survive reload, recover once and preserve same-menu pricing", async ({
  page,
}) => {
  await page.goto("/");
  await testAccount(page, "오프라인 기록");
  await closeAfterSync(page);
  await tap(page, "기록하기");
  await page.getByLabel("식당 이름").fill("미식당");
  await page.getByLabel("먹은 메뉴").fill("비빔밥");
  await enterPrices(page, 10000, 12000);
  await save(page, () => tap(page, "시식 기록 저장"));
  await openJournal(page);
  await tap(page, "재방문 기록하기");
  await enterPrices(page, 10000, 9000);
  await page.route("**/api/guide", (route) =>
    route.request().method() === "PUT" ? route.abort() : route.continue(),
  );
  await tap(page, "재방문 기록 저장");
  await expect(button(page, "동기화 문제 확인하기")).toBeVisible();
  await page.unroute("**/api/guide");
  await save(page, () => page.reload());
  await expect(page.locator(".rh-preview")).toContainText("가심비 120 → 90");
  const reply = page.waitForResponse(
    (r) => r.url().endsWith("/api/guide") && r.request().method() === "GET",
  );
  await page.reload();
  const { rows } = await (await reply).json();
  expect(rows).toHaveLength(2);
  expect(rows.map((row) => row.data.fairPrice)).toEqual([9000, 12000]);
  expect(rows[0].data.series).toBe(rows[1].data.id);
});

test("conflicting prices require a choice and keep the selected revision", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(55000);
  await page.goto("/");
  const email = await testAccount(page, "다른 기기 가격");
  await closeAfterSync(page);
  await tap(page, "기록하기");
  await page.getByLabel("식당 이름").fill("첫 번째 식당");
  await page.getByLabel("먹은 메뉴").fill("칼제비");
  await enterPrices(page, 10000, 10000);
  await save(page, () => tap(page, "시식 기록 저장"));
  await openJournal(page);
  await tap(page, "칼제비 수정");
  await enterPrices(page, 10000, 11000);
  const device = await browser.newContext({ baseURL });
  try {
    const second = await device.newPage();
    await second.goto("/guide");
    await returningAccount(second, email);
    await closeAfterSync(second);
    await openJournal(second);
    await tap(second, "칼제비 수정");
    await enterPrices(second, 10000, 9000);
    await save(second, () => tap(second, "수정 내용 저장"));
    await tap(page, "수정 내용 저장");
    await tap(page, "다른 기기의 변경 확인하기");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("11000원");
    await expect(dialog).toContainText("9000원");
    await dialog.getByRole("button", { name: /서버 기록 사용/ }).click();
    await closeAfterSync(page);
    await expect(page.locator(".rv-status")).toContainText("가심비 90");
  } finally {
    await device.close();
  }
});
