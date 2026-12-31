import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

test.use({
  viewport: { width: 320, height: 640 },
  isMobile: true,
  hasTouch: true,
});

test.beforeEach(async ({ page }) => {
  await page.route("**/api/**", (route) =>
    route.request().url().endsWith("/api/feed")
      ? route.fulfill({ json: { posts: [], next: null } })
      : route.abort(),
  );
  await page.goto("/classic");
});

test("empty home offers three starting points and resumes a real meal draft", async ({
  page,
}) => {
  const start = button(page, "오늘 먹은 음식 기록하기");
  const practice = button(page, "평가 연습하기");
  const taste = page.getByRole("button", { name: /내 입맛 알아보기/ });
  for (const entry of [start, practice, taste])
    await expect(entry).toBeInViewport({ ratio: 1 });
  await start.click();
  const dish = page.getByPlaceholder("먹은 메뉴");
  await dish.fill("등심 돈카츠");
  await expect(page.getByLabel("이 집을 기억할 한마디")).toHaveAttribute(
    "placeholder",
    /튀김옷/,
  );
  await button(page, "닫기").click();
  await button(page, "이어서 기록하기").click();
  await expect(dish).toHaveValue("등심 돈카츠");
  await dish.fill("비빔 쌀국수");
  await expect(page.getByLabel("추가 메모")).not.toHaveAttribute(
    "placeholder",
    /국물/,
  );
  await button(page, "닫기").click();
  await practice.click();
  await expect(button(page, "신라면")).toBeVisible();
  await button(page, "닫기").click();
  await taste.click();
  await expect(page.locator(".standard")).toContainText("신라면");
});

test("the three local menus have separate notes, questions and no implicit save", async ({
  page,
}) => {
  const sample = page.getByRole("region", { name: "강남역 메뉴 미리보기" });
  await expect(sample).toHaveCount(0);
  await button(page, "내 식사").click();
  const journal = () => page.evaluate(() => localStorage.getItem("wse1"));
  const ui = page.getByRole("dialog", { name: "메뉴별 시식 연습" });
  const tap = (name) => button(ui, name).click();
  const ingredient = ui.getByLabel("떠오른 재료");
  const phrase = ui.getByLabel("이 집을 기억할 한마디");
  const pictures = sample.locator("img");
  await expect(pictures).toHaveCount(3);
  await expect
    .poll(() =>
      pictures.evaluateAll((items) =>
        items.every((img) => img.naturalWidth > 0),
      ),
    )
    .toBe(true);
  await expect(page.locator(".feed article")).toHaveCount(0);
  const before = await journal();
  const writes = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/") && r.method() !== "GET") writes.push(r.url());
  });
  const pork = sample.getByRole("button", { name: /정돈 강남점/ });
  await pork.click();
  await expect(ui.getByRole("button", { name: /기록 저장|게시/ })).toHaveCount(
    0,
  );
  await phrase.fill("첫 조각의 바삭함");
  await tap("다음 · 향과 재료");
  await expect(ui.getByRole("tab", { selected: true })).toHaveText("불과 열");
  await ingredient.fill("버터");
  await tap("구운 빵가루");
  await tap("돼지고기");
  await expect(ingredient).toHaveValue("버터, 구운 빵가루, 돼지고기");
  await tap("돼지고기");
  await tap("미리보기");
  await expect(ui).toContainText("버터, 구운 빵가루");
  await tap("다른 메뉴");
  await expect(
    ui.getByRole("heading", { name: "매운 소곱창 쌀국수" }),
  ).toBeVisible();
  await expect(phrase).toHaveValue("");
  await tap("향과 재료");
  await expect(ui.getByRole("tab", { selected: true })).toHaveText("육수·버섯");
  await expect(ingredient).toHaveValue("");
  await tap("고추기름");
  await tap("다음 · 질감과 무게");
  await expect(ui).toContainText("매운 기운");
  await tap("화끈함");
  await tap("다른 메뉴");
  await tap("질감과 무게");
  await expect(ui).toContainText("만두피와 소");
  await ui.locator("summary").click();
  await expect(ui.getByRole("group", { name: "조리" })).toContainText(
    "피의 두께",
  );
  await tap("조리4");
  await tap("다른 메뉴");
  await expect(phrase).toHaveValue("첫 조각의 바삭함");
  await tap("미리보기");
  await expect(ui).not.toContainText("화끈함");
  await expect(ui).not.toContainText("조리 4");
  await tap("닫기");
  expect(await journal()).toBe(before);
  expect(writes).toEqual([]);
  await page.reload();
  await button(page, "내 식사").click();
  await pork.click();
  await expect(phrase).toHaveValue("");
});
