import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

test.use({
  viewport: { width: 320, height: 640 },
  isMobile: true,
  hasTouch: true,
});

// Navigation and writing are intentionally different in each edition.
const editions = [
  [
    1,
    "기고",
    "내 서재에 저장",
    ".issue",
    ".manuscript",
    ".press-entry",
    ".words",
  ],
  [
    2,
    "방문 기록",
    "방문 기록 저장",
    ".walk-stop",
    ".walk-visit",
    ".walk-entry",
    ".walk-stamps",
  ],
  [
    3,
    "식사 기록",
    "내 앨범에 저장",
    ".film-pack",
    ".film-develop",
    ".film-grid button",
    ".film-rolls",
  ],
  [
    4,
    "평가",
    "평가 저장",
    ".palate-wheel",
    ".assay",
    ".specimen",
    ".lab-meter",
  ],
  [
    5,
    "기록하기",
    "식사 저장",
    '[aria-label="메뉴 찾기"]',
    ".chat-reply",
    ".chat-thread",
    ".chat-messages",
  ],
];

async function localOnly(page) {
  const requests = [];
  await page.route("**/api/**", (route) => {
    requests.push(route.request().method() + " " + route.request().url());
    return route.abort();
  });
  await page.route("https://tiles.stadiamaps.com/**", (r) => r.abort());
  await page.route("https://tile.openstreetmap.org/**", (r) => r.abort());
  return requests;
}

async function checkScreen(page, id, name, selector) {
  const target = page.locator(
    `.edition[data-app="${id}"][data-screen="${name}"]`,
  );
  await expect(target.locator(selector).first()).toBeVisible();
  await expect(
    target.getByRole("link", { name: "앱 5개 비교" }),
  ).toHaveAttribute("href", "/looks.html#" + name);
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize().width);
}

async function record(page, id, dish) {
  const tap = (name) => button(page, name).click();
  if (id === 4) {
    await page
      .locator(".assay-lead")
      .getByRole("button", { name: /감칠맛/ })
      .click();
    await tap("식감과 여운");
    await tap("쫀득함");
    await tap("식사 정보");
    await expect(page.locator(".assay p")).toContainText("감칠맛 · 쫀득함");
  }
  await page.getByLabel("식당 이름", { exact: true }).fill("연남 수제비");
  if (id === 5) await tap("답장 보내기");
  await page
    .getByLabel(id === 2 ? "먹은 메뉴" : "메뉴 이름", { exact: true })
    .fill(dish);
  if (id === 5) {
    await tap("답장 보내기");
    await page.getByLabel("먹는 팁").fill("첫 숟갈은 양념 없이");
    await tap("답장 보내기");
    await tap("감칠맛");
  }
  if (id === 1) await page.getByLabel("기사 제목").fill("비 오는 날의 한 그릇");
  if (id === 2) await tap("단맛");
  if (id === 3)
    await page.getByLabel("사진 한마디").fill("끝 한 점은 국물에 푹");
}

for (const [id, write, submit, home, writer, library, taste] of editions) {
  test(`edition ${id} opens all four screens and saves a local meal using ${write}`, async ({
    page,
  }) => {
    const requests = await localOnly(page);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const guest = () => page.evaluate(() => localStorage.getItem("wse1"));
    const url = "/?app=" + id;
    await page.goto(url + "#home");
    await checkScreen(page, id, "home", home);
    const before = await guest();
    await button(page.getByRole("navigation"), write).click();
    await expect(page).toHaveURL(/#write$/);
    await checkScreen(page, id, "write", writer);
    await page.reload();
    await checkScreen(page, id, "write", writer);
    const dish = "들깨 수제비 " + id;
    await record(page, id, dish);
    await button(page, submit).click();
    await expect(page).toHaveURL(/#library$/);
    await checkScreen(page, id, "library", library);
    const row = page.locator(library).filter({ hasText: dish });
    await expect(row).toHaveCount(1);
    await expect(row).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url + "#taste");
    await checkScreen(page, id, "taste", taste);
    await page.goto(url + "#library");
    await page.reload();
    await checkScreen(page, id, "library", library);
    await expect(row).toHaveCount(1);
    expect(await guest()).toEqual(before);
    expect(errors).toEqual([]);
    expect(requests).toEqual([]);
  });
}
