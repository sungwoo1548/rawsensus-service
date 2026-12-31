import assert from "node:assert/strict";
import { test } from "node:test";
import { mapPoint, validPoint } from "../shared/mapPoint.js";
import { mapMetadata } from "../worker/mapMetadata.ts";
import worker from "../worker/index.ts";

const naver = "https://map.naver.com/p/entry/place/12345";
const google = "https://www.google.com/maps/place/Dining/@38.3,124.9,17z";
const kakao = "https://map.kakao.com/link/map/Example,37.5,127.1";
const point = [37.5, 127.1];

test("coordinate validation accepts only numeric WGS84 pairs", () => {
  for (const value of [point, [0, 15], [-34.12, -57.14], [90, 180]])
    assert.equal(validPoint(value), true);
  for (const value of [
    null,
    0,
    [],
    ["37.5", 127],
    [null, 127],
    [1, 2, 3],
    [NaN, 1],
    [2, Infinity],
    [127, 37],
    [1, 181],
    [-91, 0],
    [0, 0],
    { lat: 37, lng: 127 },
  ])
    assert.equal(validPoint(value), false);
});

test("only a selected place's explicit coordinates are used", () => {
  assert.deepEqual(
    mapPoint(naver + "?lng=127.1&lat=37.5&c=15,0,0,0,dh"),
    point,
  );
  assert.deepEqual(mapPoint(kakao), point);
  assert.deepEqual(
    mapPoint(google + "/data=!4m5!3d37.5!4d127.1!16sabc"),
    point,
  );
  assert.deepEqual(
    mapPoint(google + "/data=%213d-35.1%214d-87.7"),
    [-35.1, -87.7],
  );
  for (const raw of [
    undefined,
    google,
    google + "/data=!3d37!4d127!3d36!4d126",
    google + "/data=!3d91!4d127",
    google + "?center=37.5,127.1",
    "https://www.google.com/maps/dir/Dining/data=!3d37.5!4d127.1",
    "https://map.kakao.com/link/to/Example,37.5,127.1",
    "https://map.naver.com/p/directions/place/12345?lat=37.5&lng=127.1",
    "https://naver.me/short?lng=127.1&lat=37.5",
    naver + "?c=127.1,37.5,10",
    naver + "?lat=37.5&lng=",
    naver + "?lat=37.5&lng=127.1&lat=0",
    naver + "?lat=0&lng=0",
    naver.replace("naver.com", "naver.com.invalid") + "?lat=37.5&lng=127.1",
  ])
    assert.equal(mapPoint(raw), null, raw);
});

const read = (html) => mapMetadata(new Response(html), "naver");
const json = (data) =>
  '<script type="application/ld+json">' + JSON.stringify(data) + "</script>";
const location = {
  "@type": "Restaurant",
  geo: { "@type": "GeoCoordinates", latitude: "37.5", longitude: 127.1 },
};
const tags =
  '<meta property="place:location:latitude" content="37.5"><meta content="127.1" property="place:location:longitude">';

test("public head coordinates use matching metadata or unambiguous venue geo", async () => {
  for (const markup of [
    tags,
    tags.replaceAll("place:location:", "og:"),
    json(location),
    json({ "@graph": [{ "@type": "WebPage", mainEntity: location }] }),
    json([{ "@type": "WebSite" }, location]),
  ])
    assert.deepEqual((await read(markup)).point, point);
  for (const markup of [
    "<html><head></head><body>" + tags,
    "<!--" + tags + "-->",
    "<script>const sample = " + JSON.stringify(tags) + "</script>",
    tags.replace("127.1", "999"),
    tags.replace("place:location:longitude", "og:longitude"),
    "x".repeat(65536) + tags,
    json({ "@type": "Review", itemReviewed: location }),
    json({ "@type": "Article", geo: location.geo }),
    json([location, { ...location, geo: { latitude: 36, longitude: 126 } }]),
    '<script type="application/ld+json">{"geo":INVALID</script>',
  ]) {
    const result = await read("<title>스시집</title>" + markup);
    assert.equal(result.name, "스시집");
    assert.equal(result.point, undefined);
  }
});

async function lookup(url) {
  const result = await worker.fetch(
    new Request("https://rawsensus.com/api/map-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    }),
    {},
  );
  assert.equal(result.status, 200);
  return result.json();
}

test("short links retain explicit place coordinates without forwarding query data", async (t) => {
  const short = "https://naver.me/testABC";
  const canonical = "https://m.place.naver.com/restaurant/12345/home";
  const requests = t.mock.method(globalThis, "fetch", async (url) =>
    url === short
      ? Response.redirect(naver + "?lat=37.5&lng=127.1&c=viewport")
      : new Response("<title>식당</title>", {
          headers: { "Content-Type": "text/html" },
        }),
  );
  assert.deepEqual(await lookup(short), {
    url: canonical,
    name: "식당",
    point,
  });
  assert.deepEqual(
    requests.mock.calls.map((c) => c.arguments[0]),
    [short, canonical],
  );
  requests.mock.mockImplementation(async () =>
    Response.redirect(google + "/data=!3d37.5!4d127.1"),
  );
  assert.deepEqual(
    (await lookup("https://maps.app.goo.gl/abc123")).point,
    point,
  );
  assert.deepEqual((await lookup(kakao)).point, point);
  assert.equal(requests.mock.callCount(), 3);
  requests.mock.mockImplementation(
    async () =>
      new Response(json(location), {
        headers: { "Content-Type": "text/html" },
      }),
  );
  assert.deepEqual((await lookup(canonical)).point, point);
});

test("a canonical redirect keeps coordinates only for the same place ID", async (t) => {
  const href = naver + "?lng=127.1&lat=37.5";
  const canonical = "https://m.place.naver.com/restaurant/12345/home";
  const other = canonical.replace("12345", "56789");
  const requests = t.mock.method(globalThis, "fetch", async () =>
    Response.redirect(canonical),
  );
  assert.deepEqual(await lookup(href), { url: canonical, point });
  requests.mock.mockImplementation(async (url) =>
    url === canonical
      ? Response.redirect(other)
      : new Response("", { status: 429 }),
  );
  assert.deepEqual(await lookup(href), { url: other });
});
