import { test, expect } from "@playwright/test";

test.use({
  viewport: { width: 320, height: 630 },
  isMobile: true,
  hasTouch: true,
});
const button = (page, name) => page.getByRole("button", { name, exact: true });
const place = (page) => page.getByLabel("식당 이름");
const address = (page) => page.getByLabel("주소", { exact: true });
const card = (page) => page.locator(".map-import .place-card");
const short = "https://naver.me/xw69COyL";
const url = "https://m.place.naver.com/restaurant/11592650/home";
const shared = "[네이버 지도]\n명동교자 본점\n서울 중구 명동10길 29\n" + short;

async function paste(page, text) {
  await place(page).evaluate((el, value) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", value);
    el.dispatchEvent(
      new ClipboardEvent("paste", {
        clipboardData,
        bubbles: true,
        cancelable: true,
      }),
    );
  }, text);
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/feed", (r) =>
    r.fulfill({ json: { posts: [], next: null } }),
  );
  await page.goto("/classic");
  await button(page, "글쓰기").click();
});

test("shared Naver card works offline and the address is only editable on request", async ({
  page,
}) => {
  const requests = [];
  await page.route("**/api/map-link", (r) => {
    requests.push(r.request().postDataJSON());
    return r.abort();
  });
  const pasteButton = button(page, "지도 링크 붙여넣기");
  expect((await pasteButton.boundingBox()).y).toBeLessThan(
    (await place(page).boundingBox()).y,
  );
  await page.getByLabel("먹은 메뉴").fill("칼국수");
  await page.getByLabel("추가 메모").fill("마늘 향이 선명했다.");
  await paste(page, shared + "?tracking=discard");
  await expect(card(page)).toContainText("명동교자 본점");
  await expect(card(page)).toContainText("서울 중구 명동10길 29");
  await expect(address(page)).toHaveCount(0);
  await expect(card(page).locator(".place-thumb svg")).toBeVisible();
  await button(page, "식당 정보 수정").click();
  await expect(place(page)).toHaveValue("명동교자 본점");
  await expect(address(page)).toHaveValue("서울 중구 명동10길 29");
  await address(page).fill("서울 중구 명동10길 29 1층");
  await button(page, "식당 정보 수정 완료").click();
  await expect(address(page)).toHaveCount(0);
  await expect(card(page)).toContainText("명동10길 29 1층");
  await button(page, "미리보기").click();
  const proof = page.getByRole("region", { name: "시식 노트 미리보기" });
  await expect(proof).toContainText("마늘 향이 선명했다.");
  await expect(proof.getByRole("link")).toHaveAttribute("href", short);
  await button(page, "기록 저장").click();
  await expect(page.locator(".log")).toContainText("명동10길 29 1층");
  await page.reload();
  await button(page, "글쓰기").click();
  await paste(page, short);
  await expect(card(page)).toContainText("명동교자 본점");
  await expect(card(page)).toContainText("서울 중구 명동10길 29 1층");
  await expect(
    page.getByRole("button", { name: /지난 방문과 비교하기/ }),
  ).toBeVisible();
  await button(page, "지도 연결 해제").click();
  await expect(address(page)).toHaveCount(0);
  await expect(place(page)).toHaveValue("명동교자 본점");
  expect(requests.length).toBeGreaterThan(0);
  for (const request of requests) expect(request).toEqual({ url: short });
});

test("pasting only a URL looks up the normalized link and keeps concurrent edits", async ({
  page,
}) => {
  let respond;
  const response = new Promise((resolve) => (respond = resolve));
  await page.route("**/api/map-link", async (route) => {
    await response;
    await route.fulfill({
      json: { url, name: "명동교자 본점", address: "서울 중구 명동10길 29" },
    });
  });
  const request = page.waitForRequest("**/api/map-link");
  await paste(page, "개인 메모\n" + short + "?share=discard");
  expect((await request).postDataJSON()).toEqual({ url: short });
  await expect(button(page, "기록 저장")).toBeDisabled();
  await page.getByLabel("먹은 메뉴").fill("만두");
  respond();
  await expect(card(page)).toContainText("명동교자 본점");
  await expect(card(page)).toContainText("서울 중구 명동10길 29");
  await expect(page.getByLabel("먹은 메뉴")).toHaveValue("만두");
  await button(page, "기록 저장").click();
  await expect(page.locator(".log a")).toHaveAttribute("href", url);
});

test("one-tap clipboard import handles Google and Kakao and preserves the draft on unsupported links", async ({
  page,
}) => {
  await page.route("**/api/map-link", (r) => r.abort());
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        readText: async () =>
          "https://www.google.com/maps/place/Seoul+Cafe,+Jongno/@37,127,17z",
      },
    }),
  );
  await button(page, "지도 링크 붙여넣기").click();
  await expect(card(page)).toContainText("Seoul Cafe");
  await expect(card(page)).toContainText("Jongno");
  await button(page, "식당 정보 수정").click();
  await paste(
    page,
    "[카카오맵] 서울 수제비\n서울 종로구 사직로 10\nhttps://kko.to/abcdEFG",
  );
  await expect(card(page)).toContainText("서울 수제비");
  await expect(card(page)).toContainText("서울 종로구 사직로 10");
  await button(page, "식당 정보 수정").click();
  await paste(page, "https://naver.me.example.com/abcde");
  await expect(page.getByText(/장소 링크 한 개/)).toBeVisible();
  await expect(place(page)).toHaveValue("서울 수제비");
  await expect(address(page)).toHaveValue("서울 종로구 사직로 10");
});

test("manual edits cancel a pending lookup, restricted previews never turn URLs into names", async ({
  page,
}) => {
  let finish;
  const waiting = new Promise((resolve) => (finish = resolve));
  await page.route("**/api/map-link", async (route) => {
    if (route.request().postDataJSON().url === short) {
      await waiting;
      await route.fulfill({ json: { url, name: "이전 응답" } });
    } else await route.fulfill({ json: { url } });
  });
  const request = page.waitForRequest("**/api/map-link");
  await paste(page, short);
  await request;
  await place(page).fill("직접 쓴 가게");
  finish();
  await expect(button(page, "기록 저장")).toBeEnabled();
  await expect(place(page)).toHaveValue("직접 쓴 가게");
  await place(page).clear();
  await paste(page, "https://map.naver.com/p/entry/place/11592650?c=17");
  await expect(page.getByText(/이름은 직접 입력/)).toBeVisible();
  await expect(place(page)).toHaveValue("");
  await place(page).fill("직접 적은 상호");
  await button(page, "식당 정보 수정 완료").click();
  await expect(card(page)).toContainText("직접 적은 상호");
  await expect(page.locator(".map-import a")).toHaveAttribute("href", url);
  await expect(page.getByText(/이름은 직접 입력/)).toHaveCount(0);
});
