import { test, expect } from "@playwright/test";

test.use({
  viewport: { width: 375, height: 812 },
  isMobile: true,
  hasTouch: true,
});
import { button, signInDialog, testAccount, synced } from "./auth-helpers.js";

test("small screens keep visibility controls and author disclosure beside the save action", async ({
  page,
}) => {
  await page.goto("/classic");
  await testAccount(page, "공개 설정 확인");
  await button(page, "닫기").click();
  await synced(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await button(page, "내 식사").click();
  await expect(
    page.getByRole("region", { name: "강남역 메뉴 미리보기" }),
  ).toHaveCount(0);
  await button(page, "글쓰기").click();
  const me = page.getByRole("radio", { name: "나만 보기" });
  const share = page.getByRole("radio", { name: "피드 공개" });
  await expect(me).toBeChecked();
  await expect(share).toBeInViewport({ ratio: 1 });
  await share.check();
  const name = page.getByLabel("공개 닉네임");
  await expect(name).toBeInViewport({ ratio: 1 });
  await expect(page.getByText(/누구나 식당/)).toBeInViewport({ ratio: 1 });
  await expect(button(page, "피드에 게시")).toBeInViewport({ ratio: 1 });
  await name.fill("한 입");
  await button(page, "완료").click();
  await expect(
    page.getByRole("button", { name: /한 입.*닉네임 수정/ }),
  ).toBeVisible();
  await me.check();
  await expect(name).toHaveCount(0);
  await expect(button(page, "기록 저장")).toBeVisible();
});

test("Google sign-in preserves guest meals until transfer, remembers login, and separates accounts", async ({
  page,
}) => {
  await page.goto("/classic");
  await button(page, "글쓰기").click();
  await page.getByPlaceholder("식당 이름").fill("비회원 식당");
  await page.getByPlaceholder("먹은 메뉴").fill("비회원 냉면");
  await expect(page.getByRole("radio", { name: "피드 공개" })).toHaveCount(0);
  await button(page, "기록 저장").click();
  await expect(page.locator(".log")).toContainText("비회원 냉면");
  await testAccount(page, "미식가 하나");
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("wse1")).meals.length,
    ),
  ).toBe(1);
  await expect(page.locator(".guest-move p").first()).toHaveText("식사 1건");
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
  await page.goto("/classic");
  const provider = await signInDialog(page);
  await provider.close();
  await expect(page.getByRole("alert")).toContainText("취소", {
    timeout: 10000,
  });
  await button(page, "로그인 없이 계속하기").click();
  await expect(button(page, "글쓰기")).toBeVisible();
});

test("account shows only transferable guest actions when no meals have been recorded", async ({
  page,
}) => {
  await page.goto("/classic");
  await page.evaluate(() =>
    localStorage.setItem(
      "wse1",
      JSON.stringify({
        meals: [],
        answers: {},
        history: [],
        comments: { sample: [{ text: "표시용 댓글" }] },
        hearts: { former: false },
        polls: [{ time: Date.now(), q: 0, value: "라떼" }],
      }),
    ),
  );
  await testAccount(page, "한 입 기록가");
  await synced(page);
  await expect(page.locator(".guest-move p").first()).toHaveText(
    "한 입 질문 답변 1건",
  );
  await button(page, "닫기").click();
  await page.evaluate(() => {
    const journal = JSON.parse(localStorage.getItem("wse1"));
    journal.polls = [];
    localStorage.setItem("wse1", JSON.stringify(journal));
  });
  await button(page, "내 계정").click();
  await expect(page.getByRole("dialog", { name: "내 계정" })).toBeVisible();
  await expect(button(page, "비회원 기록 옮기기")).toHaveCount(0);
});
