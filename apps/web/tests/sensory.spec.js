import { test, expect } from "@playwright/test";

test.use({
  viewport: { width: 320, height: 640 },
  isMobile: true,
  hasTouch: true,
});

const button = (scope, name) =>
  scope.getByRole("button", { name, exact: true });
const group = (scope, name) => scope.getByRole("group", { name, exact: true });
const fits = async (page) => {
  const scroll = page.locator(".compose-scroll:visible");
  expect(await scroll.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
};
test.beforeEach(async ({ page }) => {
  await page.route("**/api/feed", (r) =>
    r.fulfill({ json: { posts: [], next: null } }),
  );
  await page.goto("/");
  await button(page, "식사 기록").click();
  await page.getByLabel("식당 이름").fill("서촌 주방");
  await page.getByLabel("먹은 메뉴").fill("숯불 갈비");
});

test("tasting groups keep selection order, limits and independent fields across a draft and a save", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  const signature = page.getByLabel("이 집을 기억할 한마디");
  await signature.fill("  불향 끝에 배 한 조각  ");
  await signature.press("Enter");
  await tap("단맛");
  await tap("배");
  await tap("강렬함");
  await button(group(page, "뒤에서 받쳐준 맛은?"), "산미").click();
  await fits(page);
  await tap("향과 재료");
  await tap("숯불");
  await tap("구운 대파");
  await tap("과일·꽃");
  await tap("유자 껍질");
  await expect(button(page, "매실")).toBeDisabled();
  await tap("구운 대파 삭제");
  await tap("배");
  await page.getByLabel("떠오른 재료").fill("볶은 밤");
  await fits(page);
  await tap("질감과 무게");
  await tap("바삭함");
  await tap("사르르 녹음");
  await expect(button(page, "아삭함")).toBeDisabled();
  await tap("묵직함");
  await tap("얼얼함");
  await fits(page);
  await tap("끝맛과 길이");
  await tap("고소함");
  await tap("길게 남음");
  await fits(page);
  await tap("닫기");
  await tap("식사 기록");
  await expect(button(page, "배")).toHaveAttribute("aria-pressed", "true");
  await button(group(page, "첫입의 맛"), "산미").click();
  await expect(button(page, "강렬함")).toHaveAttribute("aria-pressed", "false");
  await expect(
    group(page, "뒤에서 받쳐준 맛은?").getByRole("button", { pressed: true }),
  ).toHaveCount(0);
  await expect(button(page, "배")).toHaveCount(0);
  await tap("레몬");
  await tap("미리보기");
  const proof = page.getByRole("region", { name: "시식 노트 미리보기" });
  await expect(proof).toContainText("레몬 같은 산미");
  await expect(proof).toContainText("숯불 · 유자 껍질 · 배 · 볶은 밤");
  await expect(proof).toContainText("바삭함 → 사르르 녹음 · 묵직함 · 얼얼함");
  await expect(proof).toContainText("고소함 · 길게 남음");
  await fits(page);
  await tap("기록 저장");
  await expect(page.locator(".log")).toContainText("볶은 밤");
  await page.reload();
  await tap("내 식사");
  const search = page.getByLabel("내 식사 검색");
  for (const term of ["유자 껍질", "한 조각", "볶은 밤"]) {
    await search.fill(term);
    await expect(page.locator(".log")).toContainText("레몬 같은 산미");
  }
  await tap("기록 수정");
  await expect(signature).toHaveValue("불향 끝에 배 한 조각");
  await tap("향과 재료");
  await expect(page.getByLabel("떠오른 재료")).toHaveValue("볶은 밤");
  await expect(button(page, "숯불 삭제")).toBeVisible();
});

test("clearing the last descriptor preserves the original free note", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  await page.getByLabel("추가 메모").fill("익힘이 정확했다.");
  await tap("단맛");
  await tap("조청");
  await tap("기록 저장");
  await tap("기록 수정");
  await tap("단맛");
  await tap("수정 저장");
  await expect(page.locator(".log")).toContainText("익힘이 정확했다.");
  await expect(page.locator(".log .tasting-summary")).toHaveCount(0);
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem("wse1")).meals[0],
  );
  expect(saved).not.toHaveProperty("tasting");
});
