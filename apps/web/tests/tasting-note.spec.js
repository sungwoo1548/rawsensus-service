import { test, expect } from "@playwright/test";

test.use({
  viewport: { width: 320, height: 630 },
  isMobile: true,
  hasTouch: true,
});

const button = (page, name) => page.getByRole("button", { name, exact: true });
const preview = (page) =>
  page.getByRole("region", { name: "시식 노트 미리보기" });
const meals = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("wse1"))?.meals ?? []);

test.beforeEach(async ({ page }) => {
  await page.route("**/api/feed", (route) =>
    route.fulfill({ json: { posts: [], next: null } }),
  );
  await page.goto("/");
  await button(page, "식사 기록").click();
  await expect(page.locator(".note-title")).toContainText("No. 001");
  await expect(button(page, "미리보기")).toBeDisabled();
  await page.getByLabel("식당 이름").fill("서촌 주방");
  await page.getByLabel("먹은 메뉴").fill("숯불 갈비");
});

test("sensory prompts share one note and preview preserves optional scores until save", async ({
  page,
}) => {
  const note = page.getByLabel("시식평 · 한 줄 기록");
  const text = "껍질이 먼저 바삭하게 부서졌다.";
  await button(page, "식감").click();
  await expect(note).toHaveAccessibleDescription(/씹을 때/);
  await note.fill(text);
  await button(page, "여운").click();
  await expect(note).toHaveAccessibleDescription(/삼킨 뒤/);
  await expect(note).toHaveValue(text);
  await page.locator(".meal-rubric summary").click();
  await button(page, "조리5").click();
  await expect(page.locator(".rubric-question strong")).toHaveText("탁월");
  await button(page, "조리5").click();
  await expect(button(page, "조리5")).toHaveAttribute("aria-pressed", "false");
  await button(page, "조리4").click();
  await button(page, "미리보기").click();
  await expect(preview(page)).toContainText("숯불 갈비");
  await expect(preview(page)).toContainText(text);
  await expect(preview(page)).toContainText("조리 4");
  await expect(preview(page)).toContainText("일관성 보류");
  await expect(preview(page)).toContainText("나만 보기");
  expect(await meals(page)).toEqual([]);
  await button(page, "계속 쓰기").click();
  await expect(note).toHaveValue(text);
  await expect(button(page, "여운")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "조리4")).toHaveAttribute("aria-pressed", "true");
  await button(page, "미리보기").click();
  await button(page, "기록 저장").click();
  await expect(page.locator(".log")).toContainText(text);
  expect(await meals(page)).toMatchObject([
    { note: text, scores: [null, 4, null, null, null] },
  ]);
});

test("previous visit can be consulted without copying the private note or scores", async ({
  page,
}) => {
  const secret = "지난번에 혼자 온 날의 메모";
  await page.getByLabel("한 줄 기록").fill(secret);
  await page.locator(".meal-rubric summary").click();
  await button(page, "재료4").click();
  await button(page, "기록 저장").click();
  await button(page, "식사 기록").click();
  await expect(page.locator(".note-title")).toContainText("No. 002");
  const place = page.getByLabel("식당 이름");
  await place.fill("서촌 주방");
  const compare = page.getByRole("button", { name: /지난 방문과 비교하기/ });
  await expect(compare).toHaveAttribute("aria-expanded", "false");
  await compare.click();
  await expect(page.locator(".last-visit")).toContainText(secret);
  await expect(page.locator(".last-visit")).toContainText("재료 4");
  await expect(page.getByLabel("한 줄 기록")).toHaveValue("");
  await page.getByLabel("먹은 메뉴").fill("noodles".repeat(11));
  await button(page, "미리보기").click();
  await expect(preview(page)).not.toContainText(secret);
  await expect(preview(page)).not.toContainText("재료 4");
  expect(
    await preview(page).evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await button(page, "계속 쓰기").click();
  await place.fill("다른 식당");
  await expect(compare).toHaveCount(0);
});
