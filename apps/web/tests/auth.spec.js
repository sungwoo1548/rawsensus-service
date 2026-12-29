import { test, expect } from "@playwright/test";

test.use({
  viewport: { width: 375, height: 812 },
  isMobile: true,
  hasTouch: true,
});
const button = (page, name) => page.getByRole("button", { name, exact: true });
async function signInDialog(page) {
  await button(page, "로그인").click();
  const popup = page.waitForEvent("popup");
  await button(page, "Google로 로그인").click();
  const provider = await popup;
  await expect(provider).toHaveURL(/^http:\/\/127\.0\.0\.1:19099\//);
  return provider;
}
async function testAccount(page, name) {
  const provider = await signInDialog(page);
  await provider.waitForLoadState("load");
  await expect(provider.locator(".js-provider-id").first()).toHaveText(
    "Google.com",
  );
  await button(provider, "Add new account").press("Enter");
  await provider
    .locator("#email-input")
    .fill("test-" + crypto.randomUUID() + "@example.com");
  await provider.locator("#display-name-input").fill(name);
  await button(provider, "Sign in with Google.com").click();
  await expect(page.getByRole("dialog")).toContainText(name);
}
test("Google sign-in preserves guest meals until transfer, remembers login, and separates accounts", async ({
  page,
}) => {
  await page.goto("/");
  await button(page, "식사 기록").click();
  await page.getByPlaceholder("식당 이름").fill("비회원 식당");
  await page.getByPlaceholder("먹은 메뉴").fill("비회원 냉면");
  await button(page, "기록 저장").click();
  await testAccount(page, "미식가 하나");
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("wse1")).meals.length,
    ),
  ).toBe(1);
  await button(page, "비회원 기록 옮기기").click();
  await expect(page.locator("main")).toContainText("비회원 냉면");
  expect(await page.evaluate(() => localStorage.getItem("wse1"))).toBe(null);
  await page.reload();
  await expect(page.locator(".feed")).toContainText("비회원 냉면");
  await button(page, "내 계정").click();
  await button(page, "로그아웃").click();
  await expect(button(page, "로그인")).toBeVisible();
  await expect(page.locator(".feed")).not.toContainText("비회원 냉면");
  await testAccount(page, "미식가 둘");
  await expect(page.getByText("비회원 기록 옮기기")).toHaveCount(0);
  await button(page, "닫기").click();
  await expect(page.locator(".feed")).not.toContainText("비회원 냉면");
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
