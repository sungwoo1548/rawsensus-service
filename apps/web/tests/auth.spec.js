import { test, expect } from "@playwright/test";

test.use({
  viewport: { width: 375, height: 812 },
  isMobile: true,
  hasTouch: true,
});
import { button, signInDialog, testAccount, synced } from "./auth-helpers.js";
test("Google sign-in preserves guest meals until transfer, remembers login, and separates accounts", async ({
  page,
}) => {
  await page.goto("/");
  await button(page, "식사 기록").click();
  await page.getByPlaceholder("식당 이름").fill("비회원 식당");
  await page.getByPlaceholder("먹은 메뉴").fill("비회원 냉면");
  await expect(page.getByRole("switch", { name: "피드에 공개" })).toHaveCount(
    0,
  );
  await button(page, "기록 저장").click();
  await expect(page.locator(".log")).toContainText("비회원 냉면");
  await testAccount(page, "미식가 하나");
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("wse1")).meals.length,
    ),
  ).toBe(1);
  await button(page, "비회원 기록 옮기기").click();
  await expect(page.locator("main")).toContainText("비회원 냉면");
  expect(await page.evaluate(() => localStorage.getItem("wse1"))).toBe(null);
  await synced(page);
  await page.reload();
  await synced(page);
  await expect(page.locator(".feed")).not.toContainText("비회원 냉면");
  await button(page, "내 식사").click();
  await expect(page.locator(".log")).toContainText("비회원 냉면");
  await button(page, "내 계정").click();
  await button(page, "로그아웃").click();
  await expect(button(page, "로그인")).toBeVisible();
  await expect(page.locator(".feed")).not.toContainText("비회원 냉면");
  await testAccount(page, "미식가 둘");
  await expect(page.getByText("비회원 기록 옮기기")).toHaveCount(0);
  await button(page, "닫기").click();
  await synced(page);
  await expect(page.locator(".feed")).not.toContainText("비회원 냉면");
  await button(page, "내 식사").click();
  await expect(page.locator(".log")).toHaveCount(0);
});
test("closing Google sign-in returns to a usable guest flow", async ({
  page,
}) => {
  await page.goto("/");
  const provider = await signInDialog(page);
  await provider.close();
  await expect(page.getByRole("alert")).toContainText("취소", {
    timeout: 10000,
  });
  await button(page, "로그인 없이 계속하기").click();
  await expect(button(page, "식사 기록")).toBeVisible();
});
