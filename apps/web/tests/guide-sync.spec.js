import { test, expect } from "@playwright/test";
import { returningAccount, testAccount } from "./auth-helpers.js";
import { button, enterPrices, openJournal } from "./guide-helpers.js";

test.use({
  viewport: { width: 375, height: 812 },
  isMobile: true,
  hasTouch: true,
});

const dish = "산초 들깨국수";
const tap = (page, name) => button(page, name).click();
const accountDialog = (page) => page.getByRole("dialog", { name: "내 계정" });

async function ready(page) {
  const dialog = accountDialog(page);
  await expect(dialog).toContainText("서버에 저장됨", { timeout: 10000 });
  await tap(dialog, "닫기");
}

async function write(page, action) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) =>
        new URL(r.url()).pathname === "/api/guide" &&
        r.request().method() === "PUT",
      { timeout: 12000 },
    ),
    action(),
  ]);
  expect(response.status()).toBe(200);
}

async function prepareMeal(page) {
  await tap(page, "기록하기");
  await page.getByLabel("식당 이름").fill("들깨마을");
  await page.getByLabel("먹은 메뉴").fill(dish);
  await page.getByLabel("첫입과 주문 팁").fill("산초는 반만 넣었어요.");
  await enterPrices(page, 15000, 18000);
  await page.getByLabel("식사 사진 선택").setInputFiles("public/icon-192.png");
  await expect(page.getByAltText("선택한 식사 사진")).toBeVisible();
}

async function readServer(page) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) =>
        new URL(r.url()).pathname === "/api/guide" &&
        r.request().method() === "GET",
      { timeout: 12000 },
    ),
    page.reload(),
  ]);
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  return (await response.json()).rows;
}

test("unauthenticated requests cannot read, change or fetch photos from the guide", async ({
  request,
}) => {
  for (const requestPromise of [
    request.get("/api/guide"),
    request.put("/api/guide", { data: {} }),
    request.get("/api/guide/example/photo?key=photo"),
  ]) {
    expect((await requestPromise).status()).toBe(401);
  }
});

test("a signed-in guide note, photo and prices follow the owner across devices, including edits and deletion", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(60000);
  await page.goto("/");
  const email = await testAccount(page, "국수 기록가");
  await ready(page);
  await prepareMeal(page);
  await write(page, () => tap(page, "시식 기록 저장"));
  await expect(page.locator(".rv-status")).toContainText("가심비 120");
  const device = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
  });
  try {
    const second = await device.newPage();
    await second.goto("/");
    await returningAccount(second, email);
    await ready(second);
    await openJournal(second);
    const row = second.locator(".rh-mine");
    await expect(row).toHaveCount(1);
    await expect(row).toContainText("산초는 반만 넣었어요.");
    await expect(row).toContainText("가심비 120");
    const image = row.getByAltText(dish);
    await expect(image).toBeVisible();
    await expect
      .poll(() => image.evaluate((img) => img.naturalWidth))
      .toBeGreaterThan(0);
    await tap(second, dish + " 수정");
    await expect(second.getByLabel("실제로 낸 가격")).toHaveValue("15,000");
    await expect(second.getByLabel("이 가격이면 사 먹어요")).toHaveValue(
      "18,000",
    );
    await enterPrices(second, 15000, 13500);
    await write(second, () => tap(second, "수정 내용 저장"));
    await expect(second.locator(".rv-status")).toContainText("가심비 90");

    const rows = await readServer(page);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      key: expect.stringMatching(/^entry:/),
      data: {
        name: dish,
        paidPrice: 15000,
        fairPrice: 13500,
        photoKey: expect.any(String),
      },
    });
    await tap(second, "홈");
    await tap(second, "내 계정");
    await tap(accountDialog(second), "로그아웃");
    await expect(button(second, "로그인")).toBeVisible();
    await testAccount(second, "다른 기록가");
    await ready(second);
    await openJournal(second);
    await expect(second.locator(".gs-mine")).toContainText(
      "메뉴별 시식 노트 0",
    );
    expect(await readServer(second)).toEqual([]);

    await openJournal(page);
    await expect(page.locator(".rh-mine")).toContainText("가심비 90");
    await tap(page, dish + " 삭제");
    await write(page, () => tap(page.getByRole("dialog"), "기록 삭제"));
    expect(await readServer(page)).toEqual([]);
  } finally {
    await device.close();
  }
});

test("only explicit guest transfer imports guide notes and quick ratings with their own prices", async ({
  page,
}) => {
  test.setTimeout(45000);
  await page.goto("/");
  await tap(page.getByRole("article", { name: "땀땀" }), "먹어봤어요");
  await tap(page, "비슷해요");
  await tap(page, "네");
  await enterPrices(page, 12000, 9600);
  await tap(page, "내 평가 저장하고 비교");
  await expect(page.locator(".gs-note")).toContainText("가심비 80");
  await tap(page, "돌아가기");
  await prepareMeal(page);
  await tap(page, "시식 기록 저장");
  await expect(page.locator(".rv-status")).toContainText("가심비 120");
  await tap(page, "홈");
  const writes = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname === "/api/guide" && r.method() === "PUT")
      writes.push(r.method());
  });
  await testAccount(page, "비회원 기록 이전");
  const transfer = button(accountDialog(page), "비회원 기록 옮기기");
  await expect(transfer).toBeEnabled();
  expect(writes).toHaveLength(0);
  await transfer.click();
  await expect(transfer).toHaveCount(0, { timeout: 12000 });
  await ready(page);
  const rows = await readServer(page);
  expect(rows).toHaveLength(2);
  expect(rows).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        key: expect.stringMatching(/^entry:/),
        data: expect.objectContaining({
          name: dish,
          paidPrice: 15000,
          fairPrice: 18000,
        }),
      }),
      expect.objectContaining({
        key: expect.stringMatching(/^rating:/),
        data: expect.objectContaining({ paidPrice: 12000, fairPrice: 9600 }),
      }),
    ]),
  );
  await openJournal(page);
  await expect(page.locator(".rh-mine")).toContainText("가심비 120");
  await expect(page.locator(".gs-mine")).toContainText("가심비 80");
});
