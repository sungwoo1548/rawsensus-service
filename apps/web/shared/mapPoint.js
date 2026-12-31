import { mapLink } from "./mapLinks.js";

/** @returns {value is [number, number]} */
export function validPoint(value) {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    Number.isFinite(value[0]) &&
    Number.isFinite(value[1]) &&
    Math.abs(value[0]) <= 90 &&
    Math.abs(value[1]) <= 180 &&
    (value[0] !== 0 || value[1] !== 0)
  );
}

function decimal(value) {
  if (typeof value === "number") return value;
  if (
    typeof value !== "string" ||
    !/^[+-]?\d{1,3}(?:\.\d+)?$/.test(value.trim())
  )
    return NaN;
  return Number(value);
}

export function coordinatePair(latitude, longitude) {
  const point = [decimal(latitude), decimal(longitude)];
  return validPoint(point) ? point : null;
}

// Inspect the original URL locally. Normalization discards all viewport,
// routing and tracking data, but can also discard explicit place coordinates.
export function mapPoint(raw) {
  const link = mapLink(raw);
  if (!link || link.short) return null;
  const url = new URL(raw);
  const params = url.searchParams;
  if (link.provider === "kakao") {
    if (!link.name) return null;
    const [lng, lat] = link.url.split(",").reverse();
    return coordinatePair(lat, lng);
  }
  if (link.provider === "naver") {
    if (
      !/\/(?:place|restaurant|cafe)\/\d+(?:\/|$)/.test(url.pathname) ||
      /\/(?:route|directions|navigation)(?:\/|$)/.test(url.pathname) ||
      params.getAll("lat").length !== 1 ||
      params.getAll("lng").length !== 1
    )
      return null;
    return coordinatePair(params.get("lat"), params.get("lng"));
  }
  if (link.provider !== "google" || !url.pathname.startsWith("/maps/place/"))
    return null;
  // Google's @lat,lng is the camera centre, which can be far from the pin.
  const data = url.pathname.split("/data=")[1] || params.get("data");
  if (!data) return null;
  const pairs = [
    ...data
      .replace(/%21/gi, "!")
      .matchAll(/!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)(?=!|\/?$)/g),
  ];
  if (pairs.length !== 1) return null;
  return coordinatePair(pairs[0][1], pairs[0][2]);
}
