import { test, expect } from "@playwright/test";
import { button, openJournal, enterPrices } from "./guide-helpers";
import {
  personalVisits,
  publishedVisits,
} from "../src/features/gourmet/history/venueVisits";

test.use({
  viewport: { width: 320, height: 690 },
  isMobile: true,
  hasTouch: true,
});

test("interleaved meals show one venue history and separate menu histories", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  const date = (day) => page.getByLabel("방문일").fill(day);
  const store = "정돈 강남점";
  const pork = "스페셜 등심 돈카츠";
  const fillet = "안심 돈카츠";
  const table = page.getByRole("table", {
    name: store + " 방문별 메뉴와 가심비",
  });
  async function checkHistory() {
    const rows = table.locator("tbody tr");
    await expect(rows.locator("th span")).toHaveText([
      "4번째",
      "3번째",
      "2번째",
      "첫 방문",
    ]);
    await expect(rows.locator("td:first-of-type")).toContainText([
      pork,
      fillet,
      pork,
      pork,
    ]);
    await expect(rows.locator("td:last-child")).toHaveText([
      "120+2,000원",
      "80−2,000원",
      "100딱 맞아요",
      "미입력",
    ]);
    await expect(table).not.toContainText("2025-");
    expect(
      await table.evaluate((el) => el.getBoundingClientRect().right),
    ).toBeLessThanOrEqual(320);
  }
  await page.goto("/");
  await tap("기록하기");
  await page.getByLabel("식당 이름").fill(store);
  await tap("서울 강남구 강남대로110길 19-1");
  await page.getByLabel("먹은 메뉴").fill(pork);
  await date("2025-01-02");
  await tap("공개 미리보기");
  await tap("시식 기록 저장");
  async function revisit(when, fair, other = false) {
    await tap("재방문 기록하기");
    if (other) {
      await tap("다른 메뉴");
      await tap(fillet);
    }
    await date(when);
    await enterPrices(page, 10000, fair);
    await tap("공개 미리보기");
    await tap("재방문 기록 저장");
  }
  await revisit("2025-02-01", 10000);
  await revisit("2025-05-01", 12000);
  // Log the third visit last to ensure the venue respects the meal date.
  await revisit("2025-04-01", 8000, true);
  await page.reload();
  const link = "이 매장 총 4회 방문 · 메뉴 2개";
  await tap(link);
  await checkHistory();
  await tap("닫기");
  await tap(pork + " · 나");
  await tap("내 방문 기록 3회");
  await expect(page.locator(".rh-body li")).toHaveCount(3);
  await expect(page.getByRole("dialog")).not.toContainText(fillet);
  await tap("닫기");
  await openJournal(page);
  await expect(page.locator(".rn-venue").first()).toContainText(
    "총 4회 방문 · 메뉴 2개",
  );
  await checkHistory();
  await tap("프로필");
  await tap("방문 매장 1곳");
  await page.getByRole("button", { name: /정돈 강남점 총 4회 방문/ }).click();
  await checkHistory();
  await tap("닫기");
  await tap("홈");
  await button(page.getByRole("article", { name: store }), link).click();
  await checkHistory();
});

test("private notes and quick scores stay personal, including same-day repeats", () => {
  const time = new Date(2025, 1, 18, 12).getTime();
  const menus = [
    {
      name: "안심",
      author: "나",
      history: [
        { time: time - 1, fairPrice: 1, private: true },
        { time: time + 1, fairPrice: 3, sponsored: true },
        { time: time + 3, fairPrice: 5 },
      ],
    },
    {
      name: "등심",
      id: "pork",
      author: "해솔",
      sample: true,
      history: [{ time, fairPrice: 2 }],
    },
  ];
  const records = {
    pork: {
      time: time + 2,
      fairPrice: 4,
      past: [{ time, fairPrice: 3 }],
    },
  };
  expect(personalVisits(menus, records).map((v) => v.fairPrice)).toEqual([
    5, 4, 3, 3, 1,
  ]);
  expect(publishedVisits(menus, "나").map((v) => v.fairPrice)).toEqual([5]);
  expect(publishedVisits(menus, "해솔").map((v) => v.fairPrice)).toEqual([2]);
});
