import { test, expect } from "@playwright/test";

const button = (scope, name) =>
  scope.getByRole("button", { name, exact: true });
const readData = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("wse1")));
const scores = ["국물 향 2", "맵기 3", "짠맛 4", "감칠맛 4", "면 탄력 5"];

test("practice saves independent observations before showing peer examples and awards points once", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 630 });
  await page.goto("/#practice");
  const sheet = page.getByRole("dialog");
  const tap = (name) => button(sheet, name).click();
  const note = sheet.getByLabel("나의 시식 노트");
  const result = sheet.locator(".practice-result");
  const first = "국물은 처음에 짭짤하고 삼킨 뒤에 매운맛이 남아요.";
  const second = "두 번째는 면을 씹을수록 국물 향이 더 선명해요.";

  await expect(sheet).toContainText("신라면");
  await tap("신라면");
  await expect(result).not.toBeVisible();
  await tap("평가 방법");
  await expect(sheet.locator(".practice-help")).toContainText("관능 묘사분석");
  await tap("평가 방법");
  await expect(sheet).not.toContainText("건청경채");
  await tap("기본 조리");
  await expect(button(sheet, "면러버")).not.toBeVisible();
  for (const score of scores) {
    await expect(button(sheet, "한 줄 쓰기")).toBeDisabled();
    await tap(score);
  }
  await tap("한 줄 쓰기");
  await expect(button(sheet, "평가 완료")).toBeDisabled();
  await note.fill("    ");
  await expect(button(sheet, "평가 완료")).toBeDisabled();
  await note.fill(first);
  await tap("이전");
  await tap("맵기 4");
  await tap("한 줄 쓰기");
  await expect(note).toHaveValue(first);
  await page.reload();
  await expect(note).toHaveValue(first);
  await tap("평가 완료");
  await expect(result).toContainText(first);
  await expect(result).toContainText("다른 사람의 평가");
  await expect(result).toContainText("건청경채");
  await tap("면러버");
  await expect(result.locator(".sample-review")).toContainText("고소한 맛");
  await tap("불과 소금");
  await expect(result.locator(".sample-review")).toContainText("달걀");
  await expect(result.locator(".practice-insight")).toContainText(
    "맵기에서 2칸",
  );
  await expect(result).toContainText(first);

  await page.reload();
  await expect(result).toContainText(first);
  await tap("닫기");
  await button(page, "내 식사").click();
  await expect(page.locator(".stats")).toContainText(/\b5 P/);
  await button(page, "평가 연습하기").click();
  await tap("신라면");
  await tap("다시 연습하기");
  for (const score of scores) await tap(score);
  await tap("한 줄 쓰기");
  await note.fill(second);
  await tap("평가 완료");
  await expect(result).toContainText(second);
  await tap("지난번 나");
  await expect(result.locator(".sample-review")).toContainText(first);
  await expect(result.locator(".sample-review")).toContainText("기본 조리");
  await expect(result.locator(".practice-insight")).toContainText(
    "맵기에서 1칸",
  );
  await expect(result.locator(".past-notes summary")).toContainText("1개");
  await tap("닫기");
  await expect(page.locator(".stats")).toContainText(/\b5 P/);
  expect((await readData(page)).meals).toEqual([]);
});

test("practice drafts resume across taste and journal without overwriting preferences", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#taste");
  const tap = (name) => button(page, name).click();
  for (const action of [
    "덜 맵게",
    "다음 · 단맛",
    "이 정도로",
    "다음 · 짠맛",
    "덜 짜게",
    "내 입맛 보기",
  ])
    await tap(action);
  const before = await readData(page);
  expect(before.tastePreferences.heat.direction).toBe("less");

  await tap("평가 연습하기");
  await tap("신라면");
  const sheet = page.getByRole("dialog");
  for (const score of scores) await button(sheet, score).click();
  await tap("한 줄 쓰기");
  const note = sheet.getByLabel("나의 시식 노트");
  const text = "매운 향에 비해 국물은 부드럽고 면은 탱글해요.";
  await note.fill(text);
  await tap("닫기");
  await tap("내 식사");
  await expect(page.locator(".stats")).toContainText(/\b0 P/);
  await tap("평가 연습하기");
  await tap("신라면");
  await expect(note).toHaveValue(text);
  await tap("평가 완료");
  await expect(sheet.locator(".practice-result")).toContainText(text);
  const after = await readData(page);
  expect(after.meals).toEqual(before.meals);
  expect(after.tastePreferences).toEqual(before.tastePreferences);
});

test("practice from my journal stays independent of meals", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/classic");
  const tap = (name) => button(page, name).click();
  await expect(page.locator(".feed .practice-link")).toHaveCount(0);
  await tap("내 식사");
  await tap("평가 연습하기");
  await tap("신라면");
  await tap(scores[0]);
  await tap(scores[0]);
  await expect(button(page, scores[0])).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  for (const name of scores) await tap(name);
  await tap("한 줄 쓰기");
  await tap("여운");
  await expect(page.locator(".writing-tip")).toContainText("삼킨 뒤");
  await page.getByLabel("나의 시식 노트").fill("첫맛이 칼칼해요.");
  await tap("평가 완료");
  await tap("완료");
  await expect(page.locator(".stats")).toContainText("식사 0회");
  await tap("글쓰기");
  await page.getByPlaceholder("식당 이름").fill("예시식당");
  await page.getByPlaceholder("먹은 메뉴").fill("순두부");
  await tap("기록 저장");
  await tap("내 식사");
  await expect(page.locator(".stats")).toContainText("15 P");
  await expect(page.locator(".stats")).toContainText("식사 1회");
  await page.locator(".stats").click();
  await expect(page.getByRole("dialog")).toContainText(
    "평가 연습 1종 / 1회 · 5 P",
  );
});
