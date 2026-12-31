import { mapLink } from "../shared/mapLinks.js";
import { mapPoint } from "../shared/mapPoint.js";
import { mapMetadata } from "./mapMetadata.ts";
import { fields, json, readBody, reject } from "./validation.ts";

type Destination = NonNullable<ReturnType<typeof mapLink>>;
// Defense in depth: the fetcher only handles opaque IDs, never search URLs.
const shortURL =
  /^https:\/\/(?:naver\.me|kko\.to|maps\.app\.goo\.gl|goo\.gl\/maps)\/[A-Za-z0-9_-]{2,128}$/;
const placeURL =
  /^https:\/\/(?:m\.place\.naver\.com\/restaurant\/\d+\/home|place\.map\.kakao\.com\/\d+)$/;

// Best effort per-isolate burst control for the public lookup. Keep only this minute.
const visits = new Map<string, number>();
let interval = 0;
function checkBurst(request: Request) {
  const minute = Math.floor(Date.now() / 60000);
  if (minute !== interval) {
    visits.clear();
    interval = minute;
  }
  const ip = request.headers.get("CF-Connecting-IP") || "local";
  const count = visits.get(ip) ?? 0;
  if (count >= 20 || (!count && visits.size >= 2048)) reject(429, "rate_limit");
  visits.set(ip, count + 1);
}

async function resolve(initial: Destination, signal: AbortSignal, raw: string) {
  let link = initial;
  let point = mapPoint(raw);
  const seen = new Set<string>();
  while (seen.size < 3) {
    const { url, name, address, short } = link;
    if (!short && name)
      return {
        url,
        name,
        address: address || undefined,
        ...(point && { point }),
      };
    if (!(short ? shortURL : placeURL).test(url)) reject();
    if (seen.has(url)) break;
    seen.add(url);
    const response = await fetch(url, {
      redirect: "manual",
      signal,
      headers: {
        Accept: "text/html",
        "User-Agent": "Rawsensus/1.0 (+https://rawsensus.com)",
      },
    }).catch(() => null);
    if (!response) break;
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      await response.body?.cancel();
      const location = response.headers.get("Location");
      let target = null;
      try {
        if (location) {
          const next = new URL(location, url).href;
          target = mapLink(next);
          point = mapPoint(next) ?? (target?.url === url ? point : null);
        }
      } catch {
        reject();
      }
      if (!target || target.provider !== initial.provider) reject();
      link = target;
      continue;
    }
    if (
      !short &&
      response.ok &&
      /^text\/html\b/i.test(response.headers.get("Content-Type") ?? "")
    ) {
      const metadata = await mapMetadata(response, link.provider).catch(
        () => ({}),
      );
      return { url, ...(point && { point }), ...metadata };
    }
    await response.body?.cancel();
    break;
  }
  if (link.short) reject(422, "unresolved_link");
  return {
    url: link.url,
    ...(point && { point }),
    name: link.name || undefined,
    address: link.address || undefined,
  };
}

export async function handleMapLookup(request: Request) {
  if (request.method !== "POST") reject(405, "method_not_allowed");
  const site = request.headers.get("Sec-Fetch-Site");
  if (site && site !== "same-origin") reject(403, "forbidden");
  const body = await readBody(request, "application/json", 8192);
  const data = await body.json().catch(() => reject());
  if (!fields(data, ["url"]) || typeof data.url !== "string") reject();
  const link = mapLink(data.url);
  if (!link) reject();
  checkBurst(request);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    return json(await resolve(link, controller.signal, data.url));
  } finally {
    clearTimeout(timer);
  }
}
