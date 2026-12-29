import assert from "node:assert/strict";
import { test } from "node:test";
import { mapImage } from "../shared/mapImage.js";
import worker from "../worker/index.ts";

const short = "https://naver.me/Short123";
const canonical = "https://m.place.naver.com/restaurant/12345/home";
const redirect = (location) =>
  new Response(null, { status: 307, headers: { location } });
const page = (body) =>
  new Response(body, {
    headers: { "Content-Type": "text/html; charset=UTF-8" },
  });

function lookup(url, extraHeaders = {}) {
  return worker.fetch(
    new Request("https://rawsensus.com/api/map-link", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer local-only",
        Cookie: "private=1",
        ...extraHeaders,
      },
      body: JSON.stringify({ url }),
    }),
    {},
  );
}

test("a Naver short code becomes a canonical restaurant and public preview", async (t) => {
  const requests = t.mock.method(globalThis, "fetch", async (url) =>
    url === short
      ? redirect("https://m.place.naver.com/share?id=12345&tabsPath=%2Fhome")
      : page(`<head><meta content="파스타 &amp; 화덕 : 네이버" property="og:title">
          <meta property='og:description' content='서울 중구 명동10길 29'></head>`),
  );
  const result = await lookup(short + "?tracking=private");
  assert.equal(result.status, 200);
  assert.equal(result.headers.get("Cache-Control"), "private, no-store");
  assert.deepEqual(await result.json(), {
    url: canonical,
    name: "파스타 & 화덕",
    address: "서울 중구 명동10길 29",
  });
  assert.deepEqual(
    requests.mock.calls.map((c) => c.arguments[0]),
    [short, canonical],
  );
  for (const call of requests.mock.calls) {
    const init = call.arguments[1];
    assert.equal(init.redirect, "manual");
    const headers = new Headers(init.headers);
    assert.equal(headers.has("authorization"), false);
    assert.equal(headers.has("cookie"), false);
  }
});

test("only supported links can be resolved, and every redirect is checked", async (t) => {
  const requests = t.mock.method(globalThis, "fetch", async () =>
    redirect("https://blog.naver.com/notes"),
  );
  for (const url of [
    "https://example.org",
    "https://naver.me.example.org/abc",
    "https://user@naver.me/abc",
    "http://127.0.0.1/api/map-link",
  ]) {
    assert.equal((await lookup(url)).status, 400);
  }
  assert.equal(
    (await lookup(short, { "Sec-Fetch-Site": "cross-site" })).status,
    403,
  );
  assert.equal(
    (await lookup(short, { "Content-Type": "text/plain" })).status,
    415,
  );
  assert.equal((await lookup("x".repeat(8193))).status, 413);
  assert.equal(requests.mock.callCount(), 0);
  assert.equal((await lookup(short)).status, 400);
  requests.mock.mockImplementation(async () =>
    redirect("https://place.map.kakao.com/1234"),
  );
  assert.equal((await lookup(short)).status, 400);
  requests.mock.mockImplementation(async () => redirect(short));
  assert.equal((await lookup(short)).status, 422);
  assert.equal(requests.mock.callCount(), 3);
});

test("limited previews preserve the place link without treating error text or reviews as the name and address", async (t) => {
  const requests = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("blocked", { status: 429 }),
  );
  assert.deepEqual(await (await lookup(canonical)).json(), { url: canonical });
  requests.mock.mockImplementation(async () =>
    page(
      `<head><title>네이버 플레이스</title><meta name="description" content="방문자 리뷰 123"></head><body><meta property="og:title" content="ignored">`,
    ),
  );
  assert.deepEqual(await (await lookup(canonical)).json(), { url: canonical });
  requests.mock.mockImplementation(async () =>
    page("X".repeat(65536) + "<title>too late</title>"),
  );
  assert.deepEqual(await (await lookup(canonical)).json(), { url: canonical });
  assert.equal(requests.mock.callCount(), 3);
});

test("Kakao and Google map redirects use only place metadata or an embedded name", async (t) => {
  const kakao = "https://place.map.kakao.com/311";
  const requests = t.mock.method(globalThis, "fetch", async (url) => {
    if (url === kakao) return page("<title>단팥집 | 카카오맵</title>");
    if (url === "https://kko.to/abc123") return redirect(kakao);
    return redirect(
      "https://www.google.com/maps/place/Example+Cafe,+Seoul/@37.1,127.1,14z",
    );
  });
  assert.deepEqual(await (await lookup("https://kko.to/abc123")).json(), {
    url: kakao,
    name: "단팥집",
  });
  const google = await (await lookup("https://maps.app.goo.gl/aBc123")).json();
  assert.equal(google.name, "Example Cafe");
  assert.equal(google.address, "Seoul");
  assert.equal(requests.mock.callCount(), 3);
});

test("public previews bound outbound requests per minute", async (t) => {
  const requests = t.mock.method(globalThis, "fetch", async () =>
    page("<title>식당</title>"),
  );
  const headers = { "CF-Connecting-IP": "192.0.2.1" };
  t.mock.method(Date, "now", () => 600000);
  for (let i = 0; i < 20; i++)
    assert.equal((await lookup(canonical, headers)).status, 200);
  assert.equal((await lookup(canonical, headers)).status, 429);
  assert.equal(requests.mock.callCount(), 20);
});

test("map card returns the preferred provider photo without fetching it", async (t) => {
  const photo = "ldb-phinf.pstatic.net/20261229_12/menu.jpg";
  const requests = t.mock.method(globalThis, "fetch", async () =>
    page(`<meta property="og:image" content="https://${photo}">
    <meta property="og:image:secure_url" content="//${photo}?type=w640">`),
  );
  assert.deepEqual(await (await lookup(canonical)).json(), {
    url: canonical,
    image: "https://" + photo + "?type=w640",
  });
  const thumb =
    "//img1.kakaocdn.net/cthumb/local/C800x400.q50/?fname=http%3A%2F%2Ft1.kakaocdn.net%2Flocal%2FkakaomapPhoto%2Freview%2F873510229dde7d00f7ba23cc2cb153ce9e6d098d%3Foriginal";
  requests.mock.mockImplementation(async () =>
    page(`<meta property="og:image:secure_url" content="https://${photo}">
    <meta content="${thumb}" property="og:image">`),
  );
  const card = await (await lookup("https://place.map.kakao.com/311")).json();
  assert.equal(card.image, "https:" + thumb);
  assert.equal(requests.mock.callCount(), 2);
});

test("map photo filters reject logos, mixed providers and untrusted thumbnail sources", () => {
  const path = "ldb-phinf.pstatic.net/20261229_12/";
  const proxy = "https://search.pstatic.net/common/?src=";
  const allowed = "https://" + path + "food.jpg";
  assert.equal(mapImage("http://" + path + "food.jpg", "naver"), allowed);
  assert.equal(mapImage(allowed, "kakao"), "");
  for (const raw of [
    "https://" + path + "logo.png",
    "https://attacker@" + path + "food.jpg",
    "https://ldb-phinf.pstatic.net.example.org/20261229_12/food.jpg",
    proxy + encodeURIComponent("https://example.org/food.jpg"),
    proxy + encodeURIComponent(allowed) + "&src=https://example.org",
    "javascript:alert(1)",
  ])
    assert.equal(mapImage(raw, "naver"), "");
  assert.equal(
    mapImage(
      "https://img1.kakaocdn.net/cthumb/local/C800x400.q50/?fname=https://example.com",
      "kakao",
    ),
    "",
  );
});
