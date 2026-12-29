import { test, expect } from "@playwright/test";

for (const v of ["a", "b", "c"])
  for (const w of [390, 1280])
    test(v + w, async ({ page: p }) => {
      await p.setViewportSize({ width: w, height: w === 390 ? 844 : 900 });
      await p.goto("/#" + v);
      const click = (name) =>
        p.getByRole("button", { name, exact: true }).click();
      await p.locator(".card").first().click();
      await p.screenshot({
        path: "preview/" + v + w + ".png",
        fullPage: false,
      });
      const check = async () =>
        expect(
          await p.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(w);
      await check();
      for (let i = 0; i < { a: 3, b: 6, c: 1 }[v]; i++)
        await p.locator(".actions .primary").click();
      await expect(p.locator("article").first()).toContainText("매콤한 국물");
      await click("내 식사로");
      await click("라떼");
      await click("취향");
      await expect(p.locator("main")).toContainText("라떼");
      await click("내 식사");
      await click("식사 기록");
      await p.getByPlaceholder("식당 이름").fill("테스트식당");
      await p.getByPlaceholder("먹은 메뉴").fill("비빔면");
      await p.locator("summary").click();
      await click("재료4");
      await click("기록 저장");
      await p.locator(".comment input").first().fill("맛있다");
      await p.locator(".comment button").first().click();
      await click("Plus");
      await click("무료로 체험하기");
      await check();
      await p.reload();
      await click("내 식사");
      for (const s of ["맛있다", "재료 4", "10 P", "체험 관리"])
        await expect(p.locator("main")).toContainText(s);
    });
for (const width of [390, 1440])
  test("guide" + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await p.goto("/");
    await p.getByRole("button", { name: "가이드", exact: true }).click();
    await p.evaluate(() => document.fonts.ready);
    const tap = (name) => p.getByRole("button", { name, exact: true }).click();
    await p.screenshot({
      path: "preview/guide" + width + ".png",
      fullPage: false,
    });
    await tap("다음 식당");
    await tap("평가 노트 읽기");
    await expect(p.locator("main")).toContainText("판단 보류");
    await tap("면과 하루 저장");
    await p.screenshot({
      path: "preview/note" + width + ".png",
      fullPage: false,
    });
    await tap("내 식사 기록하기");
    await expect(p.getByPlaceholder("식당 이름")).toHaveValue("면과 하루");
    await tap("기록 저장");
    await expect(p.locator("main")).toContainText("매운 닭 육수 라멘");
    await p.reload();
    await tap("가이드");
    await tap("저장한 곳 1");
    await expect(p.locator(".tile")).toHaveCount(1);
    await tap("나의 입맛 알아보기");
    await expect(p.locator(".standard")).toContainText("신라면");
    await expect(p.locator(".intensity")).toHaveCount(3);
  });
for (const width of [320, 390, 440, 768, 1440])
  test("tabs " + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: 812 });
    await p.goto("/");
    for (const name of ["피드", "가이드", "취향", "내 식사"]) {
      await p.locator("nav").getByText(name, { exact: true }).click();
      await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const rect = await p.locator("nav").boundingBox();
      expect(rect.width).toBe(width <= 480 ? width : 430);
      expect(rect.y + rect.height).toBe(812);
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await expect(p.locator("[aria-current=page]")).toHaveText(name);
    }
  });
