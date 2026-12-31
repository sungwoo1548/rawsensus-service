import { mapPoint, validPoint } from "../../../shared/mapPoint";
import { mapLink, placeName } from "../../../shared/mapLinks";
import { mapImage } from "../../../shared/mapImage";

const header =
  /^\[\s*(?:네이버\s*지도|카카오\s*(?:지도|맵)|구글\s*지도|Google Maps)\s*\]\s*/i;
const street =
  /^(?:서울|경기|인천|강원|충[남북]|충청|대전|경[남북]|경상|울산|대구|부산|전[남북]|전라|광주|제주|세종)\S*\s+.+/;

function addressLine(value = "") {
  return value.trim().replace(/\s+/g, " ").slice(0, 160);
}

export function parseShare(text) {
  const urls = text.match(/https?:\/\/[^\s<>"'\u200b]+/gi);
  if (urls?.length !== 1) return null;
  const raw = urls[0].replace(/[.,，。)\]]+$/, "");
  const link = mapLink(raw);
  if (!link) return null;
  const before = text.split(urls[0])[0].trim();
  const lines = before
    .replace(header, "")
    .split(/[\r\n]+/)
    .map((x) => x.trim())
    .filter(Boolean);
  const address = addressLine(
    lines[1]?.replace(/^(?:주소|도로명)\s*[:：]?\s*/, ""),
  );
  // Ordinary chat messages that accompany a URL must never become a place name.
  const shared =
    header.test(before) || (lines.length === 2 && street.test(address));
  const name =
    shared && !(street.test(lines[0]) && /(?:로|길|동|리)\s*\d/.test(lines[0]))
      ? placeName(lines[0])
      : "";
  return {
    ...link,
    point: mapPoint(raw),
    name: name || link.name,
    address: shared && street.test(address) ? address : link.address,
  };
}

function previous(meals, url) {
  // A Google search without a place ID can match multiple branches.
  if (
    url.startsWith("https://www.google.com/maps/search/") &&
    !url.includes("&query_place_id=")
  )
    return undefined;
  return meals.find(
    ({ mapInfo }) => mapInfo?.url === url || mapInfo?.sourceUrl === url,
  );
}

function fill(link, place, address, point, source = link.url) {
  const mapInfo = {
    url: link.url,
    address: addressLine(address),
    ...(validPoint(point) && { point }),
  };
  return {
    place,
    mapInfo: source === link.url ? mapInfo : { ...mapInfo, sourceUrl: source },
  };
}

export async function mapPreview(link, signal) {
  // Only send the normalized map link, never the clipboard or meal draft.
  const response = await fetch("/api/map-link", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: link.url }),
    credentials: "omit",
    redirect: "error",
    signal,
  });
  if (!response.ok) throw Error("Map lookup failed");
  const data = await response.json();
  const resolved = mapLink(data.url);
  if (!resolved || resolved.provider !== link.provider)
    throw Error("Invalid location");
  return { resolved, data, image: mapImage(data.image, link.provider) };
}

export async function resolveShare(link, meals, signal) {
  const known = previous(meals, link.url);
  if (link.name || known) {
    if (known && !link.name)
      return {
        place: known.place,
        mapInfo: link.point
          ? { ...known.mapInfo, point: link.point }
          : known.mapInfo,
        mapImage: undefined,
      };
    return {
      ...fill(
        link,
        link.name,
        link.address || known?.mapInfo.address,
        link.point || known?.mapInfo.point,
      ),
      mapImage: undefined,
    };
  }
  const { resolved, data, image } = await mapPreview(link, signal);
  const saved = previous(meals, resolved.url);
  return {
    ...fill(
      resolved,
      saved?.place || placeName(data.name) || resolved.name,
      saved?.mapInfo.address ||
        link.address ||
        data.address ||
        resolved.address,
      link.point ||
        data.point ||
        saved?.mapInfo.point ||
        mapPoint(resolved.url),
      link.url,
    ),
    mapImage: image,
  };
}
