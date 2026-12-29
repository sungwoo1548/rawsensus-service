import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { account, empty } from "./api-helpers.js";

const mapInfo = {
  url: "https://m.place.naver.com/restaurant/1234/home",
  sourceUrl: "https://naver.me/abc123",
  address: "서울시 중구 골목길 11",
};

function meal() {
  return {
    id: crypto.randomUUID(),
    time: 1000,
    place: "골목",
    dish: "국수",
    note: crypto.randomUUID(),
    scores: [1, null, 5, 3, null],
    likes: true,
    photoKey: null,
  };
}

async function guest(path, status = 200, method = "GET") {
  const response = await fetch("http://127.0.0.1:5190" + path, {
    method,
    redirect: "error",
  });
  expect(response.status, path).toBe(status);
  expect(response.headers.get("cache-control")).toContain("no-store");
  if (!response.ok) await response.arrayBuffer();
  return response;
}

async function feed(cursor = null) {
  const path =
    "/api/feed" + (cursor ? "?cursor=" + encodeURIComponent(cursor) : "");
  return (await guest(path)).json();
}

async function unpublish(owner) {
  const { meals } = await owner.journal();
  for (const { version, data, postId } of meals) {
    if (postId) await owner.meal(version, { ...data, publicAuthor: undefined });
  }
}

test("only explicit public fields and the currently published photo are visible", async () => {
  const owner = await account();
  const other = await account();
  const privateMeal = { ...meal(), photoKey: crypto.randomUUID(), mapInfo };
  const published = { ...privateMeal, publicAuthor: "골목 식객" };
  const jpeg = await readFile("public/ramyun/shin.jpg");
  const first = async () =>
    (await feed()).posts.find((post) => post.note === privateMeal.note);
  try {
    await owner.meal(0, privateMeal, jpeg);
    expect((await owner.journal()).meals[0].data).toEqual(privateMeal);
    expect(await first()).toBeUndefined();
    await guest(
      "/api/meals/" + privateMeal.id + "/photo?key=" + privateMeal.photoKey,
      401,
    );
    const { postId } = await owner.meal(1, published);
    expect(postId).toMatch(/^post-[\da-f-]{36}$/);
    expect((await owner.journal()).meals).toEqual([
      { version: 2, postId, data: published },
    ]);
    expect(await other.journal()).toEqual(empty);
    await other.meal(2, published, undefined, 409);
    await other.photo(privateMeal, null);
    const post = await first();
    expect(post).toEqual({
      id: postId,
      author: published.publicAuthor,
      place: published.place,
      dish: published.dish,
      note: published.note,
      scores: published.scores,
      time: expect.any(Number),
      img: "/api/feed/" + postId + "/photo?v=2",
    });
    expect(post.time).toBeGreaterThan(privateMeal.time);
    const photo = await guest(post.img);
    expect(photo.headers.get("content-type")).toBe("image/jpeg");
    expect(Buffer.from(await photo.arrayBuffer()).equals(jpeg)).toBe(true);

    const edit = { ...published, dish: "비빔국수", mapInfo: undefined };
    expect(await owner.meal(2, edit)).toEqual({ version: 3, postId });
    expect((await owner.journal()).meals[0].data).not.toHaveProperty("mapInfo");
    await owner.meal(2, privateMeal, undefined, 409);
    await guest(post.img, 404);
    const edited = await first();
    expect(edited).toMatchObject({
      id: postId,
      dish: edit.dish,
      time: post.time,
    });
    expect(
      Buffer.from(await (await guest(edited.img)).arrayBuffer()).equals(jpeg),
    ).toBe(true);
    expect(await owner.meal(3, privateMeal)).toEqual({ version: 4 });
    expect(await first()).toBeUndefined();
    await guest(edited.img, 404);
    await guest("/api/feed/" + postId + "/photo?v=4", 404);
    await owner.photo(privateMeal, jpeg);
    const republished = await owner.meal(4, published);
    expect(republished.postId).not.toBe(postId);
    await guest("/api/feed/" + postId + "/photo?v=5", 404);
    const fresh = await guest((await first()).img);
    expect(Buffer.from(await fresh.arrayBuffer()).equals(jpeg)).toBe(true);
  } finally {
    await unpublish(owner);
  }
});

test("feed is read only, private endpoints still require auth, and invalid input stays private", async () => {
  const user = await account();
  const dish = meal();
  await guest("/api/feed", 405, "PUT");
  await guest("/api/feed?cursor=tampered", 400);
  await guest("/api/meals/" + dish.id, 401, "PUT");
  await guest("/api/journal", 401);
  for (const publicAuthor of ["", " ", "a".repeat(25), null, true]) {
    await user.meal(0, { ...dish, publicAuthor }, undefined, 400);
  }
  for (const invalid of [
    null,
    { url: mapInfo.url },
    { ...mapInfo, extra: true },
    { ...mapInfo, url: "https://example.org/1234" },
    { ...mapInfo, url: mapInfo.url + "?track=1" },
    { ...mapInfo, sourceUrl: mapInfo.url },
    { ...mapInfo, sourceUrl: "https://kko.to/abc123" },
    { ...mapInfo, address: "서울\n중구" },
    { ...mapInfo, address: "서울 " },
    { ...mapInfo, address: "가".repeat(161) },
  ]) {
    await user.meal(0, { ...dish, mapInfo: invalid }, undefined, 400);
  }
  await user.meal(
    0,
    { ...dish, publicAuthor: "나", postId: "post-x" },
    undefined,
    400,
  );
  expect(await user.journal()).toEqual(empty);
});

test("server publication order paginates without duplicates across accounts", async () => {
  const owners = [await account(), await account()];
  const ids = new Set();
  const dishes = Array.from({ length: 31 }, meal);
  dishes[1].id = dishes[0].id;
  try {
    for (const [i, data] of dishes.entries()) {
      const { postId } = await owners[i % 2].meal(0, {
        ...data,
        publicAuthor: " 익명 ",
      });
      ids.add(postId);
    }
    expect(ids.size).toBe(31);
    const page = await feed();
    expect(page.posts).toHaveLength(30);
    expect(page.next).toEqual(expect.any(String));
    const next = await feed(page.next);
    const ours = [...page.posts, ...next.posts].filter((post) =>
      ids.has(post.id),
    );
    expect(new Set(ours.map((post) => post.id))).toEqual(ids);
    expect(ours).toHaveLength(31);
    for (const [index, post] of ours.entries()) {
      expect(post).toMatchObject({ author: "익명", img: null });
      if (!index) continue;
      const previous = ours[index - 1];
      expect(
        previous.time > post.time ||
          (previous.time === post.time && previous.id > post.id),
      ).toBe(true);
    }
  } finally {
    for (const owner of owners) await unpublish(owner);
  }
});
