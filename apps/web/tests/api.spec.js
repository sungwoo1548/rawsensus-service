import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";

const localApi = "http://127.0.0.1:5190/api/";
const signUp =
  "http://127.0.0.1:19099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key";

async function account() {
  // Keep the ephemeral token inside this closure and out of Playwright traces.
  const signup = await fetch(signUp, {
    method: "POST",
    redirect: "error",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: crypto.randomUUID() + "@example.com",
      password: crypto.randomUUID(),
      returnSecureToken: true,
    }),
  });
  expect(signup.status).toBe(200);
  const { idToken } = await signup.json();
  if (!idToken) throw Error("Missing emulator session");

  async function call(path, status = 200, body) {
    const headers = new Headers({ Authorization: "Bearer " + idToken });
    if (typeof body === "string")
      headers.set("Content-Type", "application/json");
    const response = await fetch(localApi + path, {
      headers,
      method: body ? "PUT" : "GET",
      body,
      redirect: "error",
    });
    expect([status].flat(), path).toContain(response.status);
    const cache = response.headers.get("cache-control");
    expect(cache).toContain("private");
    expect(cache).toContain("no-store");
    return response;
  }

  return {
    async journal() {
      return (await call("journal")).json();
    },
    async taste(version, data, status) {
      const json = JSON.stringify({ version, data });
      const response = await call("taste", status, json);
      const result = await response.json();
      if (response.status === 200)
        expect(result).toEqual({ version: version + 1 });
      if (response.status === 409)
        expect(result).toEqual({ error: "version_conflict" });
      return result;
    },
    async meal(version, data, image, status) {
      const form = new FormData();
      form.set("payload", JSON.stringify({ version, data }));
      if (image) {
        form.set(
          "photo",
          new Blob([image], { type: "image/jpeg" }),
          "meal.jpg",
        );
      }
      return (await call("meals/" + data.id, status, form)).json();
    },
    async photo({ id, photoKey }, expected) {
      const path = "meals/" + id + "/photo?key=" + photoKey;
      const response = await call(path, expected ? 200 : 404);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (expected) {
        expect(response.headers.get("content-type")).toBe("image/jpeg");
        expect(bytes.equals(expected)).toBe(true);
      }
    },
  };
}

function meal() {
  return {
    id: crypto.randomUUID(),
    time: Date.now(),
    place: "서울",
    dish: "라면",
    likes: false,
    note: "",
    scores: [null, null, null, null, null],
    photoKey: crypto.randomUUID(),
  };
}
const profile = (direction) => ({
  tastePreferences: { heat: { anchor: "shin", direction } },
});

test("matching meal IDs and photo keys stay private to each account", async () => {
  const owner = await account();
  const other = await account();
  const first = meal();
  const second = { ...first, dish: "다른 식사" };
  const shin = await readFile("public/ramyun/shin.jpg");
  const ansung = await readFile("public/ramyun/ansung.jpg");
  expect(await owner.meal(0, first, shin)).toEqual({ version: 1 });
  expect(await owner.taste(0, profile("same"))).toEqual({ version: 1 });
  expect(await other.journal()).toEqual({ meals: [], taste: null });
  await other.photo(first, null);
  await other.meal(0, second, ansung);
  await other.photo(second, ansung);
  await owner.photo(first, shin);
  expect(await other.journal()).toEqual({
    meals: [{ version: 1, data: second }],
    taste: null,
  });

  const replacement = { ...first, photoKey: crypto.randomUUID(), likes: true };
  expect(await owner.meal(1, replacement, ansung)).toEqual({ version: 2 });
  await owner.photo(first, null);
  await owner.photo(replacement, ansung);
  await owner.meal(1, first, shin, 409);
  await owner.meal(0, first, shin, 409);
  await owner.photo(replacement, ansung);
  const noPhoto = { ...replacement, photoKey: null };
  expect(await owner.meal(2, noPhoto)).toEqual({ version: 3 });
  await owner.photo(replacement, null);
  expect((await owner.journal()).meals).toEqual([
    { version: 3, data: noPhoto },
  ]);
  await other.photo(second, ansung);
});

test("the first of two competing taste updates wins without silent overwrites", async () => {
  const user = await account();
  await user.taste(0, profile("same"));
  const candidates = [profile("more"), profile("less")];
  const results = await Promise.all(
    candidates.map((data) => user.taste(1, data, [200, 409])),
  );
  expect(results).toEqual(
    expect.arrayContaining([{ version: 2 }, { error: "version_conflict" }]),
  );
  const winner =
    candidates[results.findIndex((result) => result.version === 2)];
  expect((await user.journal()).taste).toEqual({ version: 2, data: winner });
});

test("invalid records, photos and preferences leave an empty journal", async () => {
  const user = await account();
  const data = meal();
  await user.meal(0, data, undefined, 400);
  await user.meal(0, data, Buffer.from("not an image"), 415);
  await user.meal(
    0,
    { ...data, photoKey: null, scores: [6, null, null, null, null] },
    undefined,
    400,
  );
  await user.taste(0, profile("invalid"), 400);
  expect(await user.journal()).toEqual({ meals: [], taste: null });
});
