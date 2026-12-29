import { createRemoteJWKSet, customFetch, jwtVerify } from "jose";

const project = "rawsensus-web-prod";
// The Firebase securetoken service account also publishes its certificates as JWKs.
const endpoint = new URL(
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
);
let refreshAt = 0;
const keys = createRemoteJWKSet(endpoint, {
  [customFetch]: async (url, options) => {
    const response = await fetch(url, options);
    if (response.ok) {
      const control = response.headers.get("cache-control") ?? "";
      const ttl = Number(control.match(/\bmax-age=(\d+)/i)?.[1] ?? 300);
      const age = Number(response.headers.get("age") ?? 0);
      refreshAt = Date.now() + Math.max(0, ttl - age) * 1000;
    }
    return response;
  },
});

type FirebaseClaims = {
  auth_time: number;
  email?: string;
  email_verified?: boolean;
  firebase?: {
    sign_in_provider?: string;
    identities?: Record<string, unknown>;
    tenant?: string;
  };
};

function validTime(value: unknown, latest: number): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0 &&
    value <= latest
  );
}

/** The authenticated Firebase subject is the sole storage owner identifier. */
export async function verifyUser(request: Request): Promise<string> {
  const authorization = request.headers.get("authorization") ?? "";
  const token = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/i.exec(authorization)?.[1];
  if (!token || token.length > 16384) throw new Error("Invalid bearer token");

  const { payload } = await jwtVerify<FirebaseClaims>(
    token,
    async (header, jws) => {
      if (typeof header.kid !== "string" || !header.kid)
        throw new Error("Missing key id");
      // Honor shorter Google cache lifetimes alongside jose's rotation handling.
      if (keys.fresh && Date.now() >= refreshAt) await keys.reload();
      return keys(header, jws);
    },
    {
      algorithms: ["RS256"],
      issuer: "https://securetoken.google.com/" + project,
      audience: project,
      requiredClaims: ["sub", "exp", "iat", "auth_time"],
    },
  );

  const { sub, iat, auth_time, email, email_verified, firebase } = payload;
  const ids = firebase?.identities?.["google.com"];
  if (
    payload.aud !== project ||
    typeof sub !== "string" ||
    !sub.trim() ||
    sub.length > 128 ||
    !validTime(iat, Math.floor(Date.now() / 1000)) ||
    !validTime(auth_time, iat) ||
    firebase?.tenant !== undefined ||
    firebase?.sign_in_provider !== "google.com" ||
    !Array.isArray(ids) ||
    typeof ids[0] !== "string" ||
    !ids[0].trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    email_verified !== true
  )
    throw new Error("Invalid Google identity");
  return sub;
}
