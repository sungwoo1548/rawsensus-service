import { test, expect } from "@playwright/test";

const button = (scope, name) =>
  scope.getByRole("button", { name, exact: true });
const readData = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("wse1")));

test("switching products keeps the old Shin draft and finished notes, and isolates new drafts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 630 });
  const legacy = {
    attempts: [
      {
        time: 1720000000000,
        condition: "기본 조리",
        values: [2, 3, 4, 4, 5],
        note: "첫 시식 기록",
      },
    ],
    draft: {
      step: 1,
      values: [3, 4, 4, 4, 5],
      note: "신라면 연습 중",
      condition: "기억으로",
    },
  };
  await page.goto("/#practice");
  await page.evaluate(
    (old) =>
      localStorage.setItem(
        "wse1",
        JSON.stringify({
          answers: {},
          history: [],
          meals: [],
          comments: {},
          shinPractice: old,
        }),
      ),
    legacy,
  );
  await page.reload();
  const sheet = page.getByRole("dialog");
  const tap = (name) => button(sheet, name).click();
  const note = sheet.getByLabel("나의 시식 노트");
  await expect(sheet.locator(".picker-intro")).toContainText("1 / 12종 완료");
  await tap("신라면");
  await expect(note).toHaveValue(legacy.draft.note);
  await tap("제품 바꾸기");
  await tap("과자");
  await tap("허니버터칩 오리지널");
  await tap("바삭함 5");
  await tap("제품 바꾸기");
  await tap("음료");
  await tap("환타 오렌지");
  await expect(
    sheet.locator(".practice-scale [aria-pressed=true]"),
  ).toHaveCount(0);
  await tap("탄산감 2");
  await tap("제품 바꾸기");
  await tap("과자");
  await expect(button(sheet, "허니버터칩 오리지널")).toContainText(
    "이어서 쓰기",
  );
  await tap("허니버터칩 오리지널");
  await expect(button(sheet, "바삭함 5")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await tap("제품 바꾸기");
  await tap("라면");
  await tap("신라면");
  await expect(note).toHaveValue(legacy.draft.note);
  await tap("평가 완료");
  await tap("지난번 나");
  await expect(sheet.locator(".sample-review")).toContainText(
    legacy.attempts[0].note,
  );
  const data = await readData(page);
  expect(data.practices.shin.attempts).toHaveLength(2);
  expect(data.practices.honeybutter.draft.values[3]).toBe(5);
  expect(data.practices["fanta-orange"].draft.values[3]).toBe(2);
  await tap("닫기");
  await button(page, "내 식사").click();
  await expect(page.locator(".stats")).toContainText("5 P");
});

const catalogue = [
  [
    "라면",
    ["신라면", "진라면 순한맛", "안성탕면", "얼큰한 너구리"],
    ["국물 향", "맵기", "짠맛", "감칠맛", "면 탄력"],
  ],
  [
    "과자",
    [
      "포카칩 오리지널",
      "허니버터칩 오리지널",
      "새우깡 오리지널",
      "꼬북칩 초코츄러스맛",
    ],
    ["향", "단맛", "짠맛", "바삭함", "여운"],
  ],
  [
    "음료",
    [
      "코카콜라 오리지널",
      "펩시 제로슈거 라임",
      "칠성사이다 오리지널",
      "환타 오렌지",
    ],
    ["향", "단맛", "신맛", "탄산감", "여운"],
  ],
];

test("all 12 products have their own scales, examples, source, record and first completion award", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#practice");
  const sheet = page.getByRole("dialog");
  const tap = (name) => button(sheet, name).click();
  const facts = new Set();
  const samples = new Set();
  for (const [category, products, traits] of catalogue) {
    await tap(category);
    await expect(sheet.locator(".practice-item")).toHaveCount(4);
    for (const product of products) {
      await button(sheet, product)
        .locator("img")
        .evaluate((img) => img.decode());
      await tap(product);
      await expect(sheet.locator(".practice-intro")).toContainText(product);
      await expect(sheet.locator(".practice-scale b")).toHaveText(traits);
      for (const [index, label] of traits.entries())
        await tap(label + " " + (index + 1));
      await tap("한 줄 쓰기");
      await sheet.getByLabel("나의 시식 노트").fill(product + " 한 줄 평가");
      await tap("평가 완료");
      await expect(sheet.locator(".practice-reward")).toContainText("+5 P");
      await expect(sheet.locator(".ingredient-story a")).toHaveAttribute(
        "href",
        /^https:\/\//,
      );
      facts.add(await sheet.locator(".ingredient-story h3").innerText());
      await expect(sheet.locator(".sample-people button")).toHaveCount(3);
      for (const person of await sheet.locator(".sample-people button").all()) {
        await person.click();
        samples.add(
          await sheet.locator(".sample-review p").first().innerText(),
        );
      }
      await tap("제품 바꾸기");
      await expect(button(sheet, product)).toContainText("1회 · 기록 보기");
    }
  }
  expect(facts.size).toBe(12);
  expect(samples.size).toBe(36);
  await expect(sheet.locator(".picker-intro")).toContainText("12 / 12종 완료");
  await tap("라면");
  await tap("안성탕면");
  await expect(sheet.locator(".my-review")).toHaveText("안성탕면 한 줄 평가");
  await tap("닫기");
  await button(page, "내 식사").click();
  await expect(page.locator(".stats")).toContainText("60 P");
  await expect(page.locator(".stats")).toContainText("식사 0회");
});
