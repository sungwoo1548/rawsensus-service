import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "../worker/index.ts";

test("upgrade the custom domain to HTTPS before loading the app or API", async () => {
  for (const path of ["/", "/?view=taste", "/api/journal", "//example.org"]) {
    const response = await worker.fetch(
      new Request("http://rawsensus.com" + path),
      {},
    );
    assert.equal(response.status, 308);
    assert.equal(
      response.headers.get("location"),
      "https://rawsensus.com" + path,
    );
  }
});

test("HTTPS, workers.dev and local previews continue to serve assets", async () => {
  const env = { ASSETS: { fetch: (request) => new Response(request.url) } };
  for (const origin of [
    "https://rawsensus.com",
    "https://rawsensus-service.kickthebook.workers.dev",
    "http://127.0.0.1:8787",
  ]) {
    const response = await worker.fetch(new Request(origin + "/"), env);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), origin + "/");
  }
  const response = await worker.fetch(
    new Request("https://rawsensus.com/api/journal"),
    env,
  );
  assert.equal(response.status, 401);
});
