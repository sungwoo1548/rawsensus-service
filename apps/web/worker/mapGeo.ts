import { coordinatePair } from "../shared/mapPoint.js";

const venue =
  /^(?:https?:\/\/schema\.org\/)?(?:Restaurant|LocalBusiness|Place|FoodEstablishment|CafeOrCoffeeShop|BarOrPub|Bakery|IceCreamShop|FastFoodRestaurant|Brewery|Winery)$/;

type Point = [number, number];

function venuePoint(node: unknown) {
  if (
    !node ||
    typeof node !== "object" ||
    !("@type" in node) ||
    !("geo" in node)
  )
    return null;
  const type = node["@type"];
  if (![type].flat().some((key) => typeof key === "string" && venue.test(key)))
    return null;
  const { geo } = node;
  if (
    !geo ||
    typeof geo !== "object" ||
    !("latitude" in geo) ||
    !("longitude" in geo)
  )
    return null;
  return coordinatePair(geo.latitude, geo.longitude);
}

// Use only a top-level venue or the page's main entity. Don't walk through
// reviews, lists of nearby restaurants or addresses in unrelated page scripts.
function jsonPoints(head: string) {
  const points: Point[] = [];
  for (const [, attrs, body] of head.matchAll(
    /<script\b([^>]{0,2048})>([\s\S]*?)<\/script\s*>/gi,
  )) {
    if (!/\stype\s*=\s*["']application\/ld\+json["']/i.test(attrs)) continue;
    try {
      const document = JSON.parse(body);
      for (const node of [document?.["@graph"] ?? document].flat()) {
        const point = venuePoint(node) ?? venuePoint(node?.mainEntity);
        if (point) points.push(point);
      }
    } catch {
      // A provider can truncate a JSON-LD block. Leave other preview fields intact.
    }
  }
  return points;
}

export function placePoint(head: string, meta: Map<string, string>) {
  for (const prefix of [
    "place:location:",
    "og:place:location:",
    "og:location:",
    "og:",
  ]) {
    const point = coordinatePair(
      meta.get(prefix + "latitude"),
      meta.get(prefix + "longitude"),
    );
    if (point) return point;
  }
  const points = jsonPoints(head);
  const unique = new Set(points.map((point) => point.join(",")));
  return unique.size === 1 ? points[0] : null;
}
