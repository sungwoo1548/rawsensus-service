import assert from "node:assert/strict";
import { test } from "node:test";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { verifyUser } from "../worker/identity.ts";

const issuer = "https://securetoken.google.com/rawsensus-web-prod";
const provider = {
  identities: { "google.com": ["fixture-google-id"] },
  sign_in_provider: "google.com",
};
const now = Math.floor(Date.now() / 1000);
const claims = {
  aud: "rawsensus-web-prod",
  iss: issuer,
  iat: now - 5,
  exp: now + 3595,
  auth_time: now - 500,
  sub: "fixture-firebase-uid",
  email: "test@example.invalid",
  email_verified: true,
  firebase: provider,
};
const header = { alg: "RS256", kid: "fixture-key" };
const signer = await generateKeyPair(header.alg);
const publicKey = { ...(await exportJWK(signer.publicKey)), ...header };

function signed(patch = {}, protectedHeader = {}, key = signer.privateKey) {
  return new SignJWT({ ...claims, ...patch })
    .setProtectedHeader({ ...header, ...protectedHeader })
    .sign(key);
}

function request(value) {
  return new Request("https://example.invalid/api/journal?uid=other", {
    headers: { Authorization: value, "X-User-ID": "other" },
  });
}

test("accepts only verified Firebase Google ID tokens and returns the signed subject", async (t) => {
  const fetchKeys = t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(
      String(url),
      "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
    );
    return Response.json(
      { keys: [publicKey] },
      { headers: { "Cache-Control": "public, max-age=3600" } },
    );
  });

  const token = await signed();
  assert.equal(await verifyUser(request("Bearer " + token)), claims.sub);
  assert.equal(await verifyUser(request("bearer " + token)), claims.sub);
  assert.equal(fetchKeys.mock.callCount(), 1);

  const invalidClaims = [
    { iss: "https://accounts.google.com" },
    { aud: "other-project" },
    { aud: [claims.aud] },
    { sub: " " },
    { sub: "f".repeat(129) },
    { exp: now - 1 },
    { exp: undefined },
    { iat: now + 300 },
    { auth_time: undefined },
    { auth_time: now + 300 },
    { auth_time: "0" },
    { email: "" },
    { email_verified: false },
    { firebase: undefined },
    { firebase: { ...provider, sign_in_provider: "password" } },
    { firebase: { ...provider, tenant: "other" } },
    { firebase: { ...provider, identities: {} } },
  ];
  for (const patch of invalidClaims) {
    await assert.rejects(
      verifyUser(request("Bearer " + (await signed(patch)))),
      Error,
      JSON.stringify(patch),
    );
  }
  const other = await generateKeyPair("RS256");
  const wrongSigner = await signed({}, {}, other.privateKey);
  const missingKid = await signed({}, { kid: undefined });
  const unknownKid = await signed({}, { kid: "other-key" });
  for (const value of [
    "",
    "invalid",
    "Basic " + token,
    "Bearer " + token + ", invalid",
    "Bearer " + wrongSigner,
    "Bearer " + missingKid,
    "Bearer " + unknownKid,
  ]) {
    await assert.rejects(verifyUser(request(value)), Error);
  }
  assert.equal(fetchKeys.mock.callCount(), 1);
});
