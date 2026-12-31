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
  await page.goto("/classic");
  await button(page, "글쓰기").click();
  await expect(page.locator(".note-title")).toContainText("No. 001");
  await expect(button(page, "미리보기")).toBeDisabled();
  await page.getByLabel("식당 이름").fill("서촌 주방");
  await page.getByLabel("먹은 메뉴").fill("숯불 갈비");
});

test("a signature and specific observations coexist with free text and preview preserves optional scores until save", async ({
  page,
}) => {
  const note = page.getByLabel("추가 메모");
  const text = "껍질이 먼저 바삭하게 부서졌다.";
  await page.getByLabel("이 집을 기억할 한마디").fill("불향 끝에 배 한 조각");
  await button(page, "단맛").click();
  await button(page, "배").click();
  await button(page, "뚜렷함").click();
  await note.fill(text);
  await page.locator(".meal-rubric summary").click();
  await button(page, "조리5").click();
  await expect(page.locator(".rubric-question strong")).toHaveText("탁월");
  await button(page, "조리5").click();
  await expect(button(page, "조리5")).toHaveAttribute("aria-pressed", "false");
  await button(page, "조리4").click();
  await button(page, "미리보기").click();
  await expect(preview(page)).toContainText("숯불 갈비");
  await expect(preview(page)).toContainText(text);
  await expect(preview(page)).toContainText("불향 끝에 배 한 조각");
  await expect(preview(page)).toContainText("배 같은 단맛 · 뚜렷함");
  await expect(preview(page)).toContainText("조리 4");
  await expect(preview(page)).toContainText("일관성 보류");
  await expect(preview(page)).toContainText("나만 보기");
  expect(await meals(page)).toEqual([]);
  await button(page, "계속 쓰기").click();
  await expect(note).toHaveValue(text);
  await expect(button(page, "배")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "조리4")).toHaveAttribute("aria-pressed", "true");
  await button(page, "미리보기").click();
  await button(page, "기록 저장").click();
  await expect(page.locator(".log")).toContainText(text);
  expect(await meals(page)).toMatchObject([
    {
      note: text,
      tasting: {
        signature: "불향 끝에 배 한 조각",
        lead: "단맛",
        nuance: "배",
        intensity: "뚜렷함",
      },
      scores: [null, 4, null, null, null],
    },
  ]);
});

test("returning diners can pick a past dish and compare the matching visit without importing notes", async ({
  page,
}) => {
  await page.getByLabel("추가 메모").fill("처음 먹은 갈비");
  await button(page, "기록 저장").click();
  const visit = async () => {
    await button(page, "글쓰기").click();
    await page.getByLabel("식당 이름").fill("서촌 주방");
  };
  await visit();
  await page.getByLabel("먹은 메뉴").fill("쌀국수");
  await page.getByLabel("추가 메모").fill("지난번 국수");
  await button(page, "기록 저장").click();
  await visit();
  const previous = page.getByRole("group", { name: "이 식당의 최근 메뉴" });
  await expect(previous.getByRole("button")).toHaveCount(2);
  await page.getByRole("button", { name: /지난 방문과 비교하기/ }).click();
  await expect(page.locator(".last-visit")).toContainText("지난번 국수");
  await button(previous, "숯불 갈비").click();
  await expect(page.getByLabel("먹은 메뉴")).toHaveValue("숯불 갈비");
  await expect(page.getByLabel("추가 메모")).toHaveValue("");
  await page.getByRole("button", { name: /같은 메뉴와 비교하기/ }).click();
  await expect(page.locator(".last-visit")).toContainText("처음 먹은 갈비");
  await page.getByLabel("먹은 메뉴").fill("숯불갈비");
  await expect(page.locator(".last-visit")).toContainText("처음 먹은 갈비");
  await page.getByLabel("식당 이름").fill("다른 지점");
  await expect(page.locator(".last-visit")).toHaveCount(0);
});

test("previous visit can be consulted without copying the private note or scores", async ({
  page,
}) => {
  const secret = "지난번에 혼자 온 날의 메모";
  await page.getByLabel("추가 메모").fill(secret);
  await button(page, "감칠맛").click();
  await button(page, "표고").click();
  await page.locator(".meal-rubric summary").click();
  await button(page, "재료4").click();
  await button(page, "기록 저장").click();
  await button(page, "글쓰기").click();
  await expect(page.locator(".note-title")).toContainText("No. 002");
  const place = page.getByLabel("식당 이름");
  await place.fill("서촌 주방");
  const compare = page.getByRole("button", { name: /지난 방문과 비교하기/ });
  await expect(compare).toHaveAttribute("aria-expanded", "false");
  await compare.click();
  await expect(page.locator(".last-visit")).toContainText(secret);
  await expect(page.locator(".last-visit")).toContainText("표고 같은 감칠맛");
  await expect(page.locator(".last-visit")).toContainText("재료 4");
  await expect(page.getByLabel("추가 메모")).toHaveValue("");
  await page.getByLabel("먹은 메뉴").fill("noodles".repeat(11));
  await button(page, "미리보기").click();
  await expect(preview(page)).not.toContainText(secret);
  await expect(preview(page)).not.toContainText("표고");
  await expect(preview(page)).not.toContainText("재료 4");
  expect(
    await preview(page).evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await button(page, "계속 쓰기").click();
  await place.fill("다른 식당");
  await expect(compare).toHaveCount(0);
});
