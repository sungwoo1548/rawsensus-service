import { mapLink } from "../shared/mapLinks.js";
import { validPoint } from "../shared/mapPoint.js";
import { fields, reject } from "./validation.ts";

function canonicalLink(value: unknown) {
  const link = mapLink(value);
  if (!link || link.url !== value) reject();
  return link;
}

export function encodeMealMap(value: unknown) {
  if (value === undefined) return null;
  if (!fields(value, ["url", "address", "sourceUrl", "point"])) reject();
  const { url, address, sourceUrl, point } = value;
  if (point !== undefined && !validPoint(point)) reject();
  if (
    typeof address !== "string" ||
    address.length > 160 ||
    address.trim() !== address ||
    /[\p{Cc}\p{Zl}\p{Zp}]/u.test(address)
  )
    reject();

  const link = canonicalLink(url);
  if (sourceUrl !== undefined) {
    const source = canonicalLink(sourceUrl);
    if (!source.short || source.provider !== link.provider) reject();
  }
  return JSON.stringify({ url, address, sourceUrl, point });
}

// An older editor may send the same location without its optional coordinates.
export function preservePoint(next: string | null, prior?: string | null) {
  if (!next || !prior) return next;
  const info = JSON.parse(next);
  if (info.point) return next;
  const previous = JSON.parse(prior);
  if (
    previous.url !== info.url ||
    previous.address !== info.address ||
    !validPoint(previous.point)
  )
    return next;
  return JSON.stringify({ ...info, point: previous.point });
}
