import { mapLink } from "../shared/mapLinks.js";
import { fields, reject } from "./validation.ts";

function canonicalLink(value: unknown) {
  const link = mapLink(value);
  if (!link || link.url !== value) reject();
  return link;
}

export function encodeMealMap(value: unknown) {
  if (value === undefined) return null;
  if (!fields(value, ["url", "address", "sourceUrl"])) reject();
  const { url, address, sourceUrl } = value;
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
  return JSON.stringify({ url, address, sourceUrl });
}
