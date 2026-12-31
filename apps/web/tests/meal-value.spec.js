import { test, expect } from "@playwright/test";
import {
  valueOfMeal,
  valueTrend,
} from "../src/features/gourmet/history/value.js";
import {
  results,
  recognized,
} from "../src/features/gourmet/history/insights.js";

test("sponsored and unrated visits cannot earn recognition", () => {
  const history = [
    { paidPrice: 10000, fairPrice: 10000 },
    { paidPrice: 10000, fairPrice: 12000, consistency: 1 },
  ];
  expect(recognized({ history })).toBe(true);
  history.push({
    paidPrice: 10000,
    fairPrice: 8000,
    sponsored: true,
    consistency: 2,
  });
  expect(results(history)).toMatchObject({
    same: 1,
    total: 1,
    value: "100 → 120",
  });
  expect(recognized({ history })).toBe(false);
  expect(recognized({ history: [{}, history[1]] })).toBe(false);
  expect(
    recognized({ history: [{ ...history[0], private: true }, history[1]] }),
  ).toBe(false);
});

test("price ratio and difference are independent of legacy stars", () => {
  const meal = { paidPrice: 15000, fairPrice: 18000 };
  expect(valueOfMeal(meal)).toEqual({
    index: 120,
    difference: 3000,
    gap: "+3,000원",
  });
  expect(valueOfMeal({ ...meal, fairPrice: 0 })?.index).toBe(0);
  expect(valueOfMeal({ ...meal, paidPrice: 0 })).toBeNull();
  expect(valueOfMeal({ ...meal, fairPrice: null })).toBeNull();
  expect(valueTrend([{ satisfaction: 5 }, meal, { satisfaction: 1 }])).toBe(
    "120",
  );
  expect(
    recognized({
      history: [meal, { ...meal, fairPrice: 14999, consistency: 1 }],
    }),
  ).toBe(false);
});

test("quick adjustments use the menu price and support free meals", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  await page.getByRole("button", { name: "기록하기", exact: true }).click();
  const input = page.getByLabel("실제로 낸 가격", { exact: true });
  await input.fill("15,000원");
  const section = page.getByRole("region", { name: "가심비" });
  await expect(section).toContainText("이 메뉴, 얼마면 다시 사 먹을래요?");
  const adjust = (name) =>
    section.getByRole("button", { name, exact: true }).click();
  await adjust("−1,000원");
  await expect(section).toContainText("1,000원 더 싸면 사 먹어요");
  await adjust("낸 가격 그대로");
  await expect(section).toContainText("가심비 100");
  await adjust("+1,000원");
  await adjust("+1,000원");
  await expect(section).toContainText("가심비 113");
  expect(
    await section.evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
  await input.fill("0");
  await expect(section).toContainText("무료로 먹은 메뉴");
  await expect(section.locator(".mv-result")).toHaveCount(0);
});
