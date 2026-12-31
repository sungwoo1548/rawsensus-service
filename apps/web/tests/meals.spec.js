import { test, expect } from "@playwright/test";

test("quick entry", async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.route("**/api/feed", (route) =>
    route.fulfill({ json: { posts: [], next: null } }),
  );
  await p.goto("/classic");
  await p.evaluate(() => document.fonts.ready);
  const tap = (name) => p.getByRole("button", { name, exact: true }).click();
  await expect(p.locator(".zero-feed")).toBeVisible();
  await p.screenshot({ path: "preview/feed.png" });
  await tap("글쓰기");
  await p.screenshot({ path: "preview/write.png" });
  await p.getByPlaceholder("식당 이름").fill("정원");
  await p.getByPlaceholder("먹은 메뉴").fill("국밥");
  await tap("기록 저장");
  await expect(p.locator(".log")).toContainText("국밥");
  await tap("맛 평가 추가");
  await tap("조리4");
  await tap("수정 저장");
  await p.reload();
  await expect(p.locator(".zero-feed")).toBeVisible();
  await expect(p.locator(".feed")).not.toContainText("국밥");
  await tap("내 식사");
  await expect(p.locator("main")).toContainText("조리 4");
  await expect(p.locator("main")).toContainText("10 P");
});
test("only API posts appear in search, likes and bookmarks", async ({
  page: p,
}) => {
  const post = {
    id: "post-one",
    dish: "우동",
    author: "다시마",
    place: "새 식당",
    note: "국물",
    scores: [2, 3, 5, 4, null],
    time: Date.now(),
    img: null,
  };
  await p.route("**/api/feed", (route) =>
    route.fulfill({
      json: {
        posts: [
          post,
          { ...post, id: "post-two", dish: "덮밥", author: "여름" },
        ],
        next: null,
      },
    }),
  );
  await p.setViewportSize({ width: 375, height: 740 });
  await p.goto("/classic");
  const tap = (name) => p.getByRole("button", { name, exact: true }).click();
  await expect(p.locator(".feed article")).toHaveCount(2);
  await tap("피드 검색");
  await p.getByLabel("피드 검색어").fill("다시마");
  await expect(p.locator(".feed article")).toHaveCount(1);
  await tap("우동 저장");
  await tap("우동 좋아요");
  await tap("검색 닫기");
  for (const tab of ["저장", "좋아요"]) {
    await tap(tab);
    await expect(p.locator(".feed article")).toHaveCount(1);
    await expect(p.locator(".feed article")).toContainText("우동");
  }
});
test("draft, image, rating and edit persistence", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 630 });
  await p.goto("/classic");
  const tap = (name) => p.getByRole("button", { name, exact: true }).click();
  await tap("글쓰기");
  await tap("기록 저장");
  await expect(p.getByRole("alert")).toBeVisible();
  await p.getByPlaceholder("식당 이름").fill("테스트");
  await p.getByPlaceholder("식당 이름").press("Enter");
  await expect(p.getByPlaceholder("먹은 메뉴")).toBeFocused();
  await p.getByPlaceholder("먹은 메뉴").fill("감자구이");
  await p
    .getByLabel("식사 사진 선택")
    .setInputFiles("public/1476224203421-9ac39bcb3327.jpg");
  await p.locator(".meal-photo img").waitFor();
  await p.keyboard.press("Escape");
  await tap("글쓰기");
  await expect(p.getByPlaceholder("먹은 메뉴")).toHaveValue("감자구이");
  await expect(p.locator(".meal-photo img")).toBeVisible();
  await p.locator("summary").click();
  await tap("일관성3");
  await expect(p.getByRole("button", { name: "기록 저장" })).toBeInViewport({
    ratio: 1,
  });
  await tap("기록 저장");
  await p
    .locator(".log")
    .first()
    .getByRole("img", { name: "감자구이" })
    .waitFor();
  await p.reload();
  await tap("내 식사");
  const first = p.locator(".log").first();
  await expect(first.locator(".food")).toHaveAttribute(
    "src",
    /^data:image\/jpeg/,
  );
  await expect(first).toContainText("일관성 3");
  await tap("기록 수정");
  await tap("사진 제거");
  await tap("수정 저장");
  await p.reload();
  await tap("내 식사");
  await expect(first.locator(".food")).toHaveCount(0);
  await expect(p.locator(".log")).toHaveCount(1);
  await expect(p.locator(".stats")).toContainText("10 P");
  await p.getByLabel("내 식사 검색").fill("없는메뉴");
  await expect(p.locator(".log")).toHaveCount(0);
});
