import { expect } from "@playwright/test";

const localApi = "http://127.0.0.1:5190/api/";
export const empty = { meals: [], taste: null, activities: [] };
const signUp =
  "http://127.0.0.1:19099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key";

export async function account() {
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
    async activity(
      key,
      version,
      data,
      status = 200,
      clearDraftVersion = undefined,
    ) {
      const body = JSON.stringify({ key, version, data, clearDraftVersion });
      const response = await call("activity", status, body);
      return response.json();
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
