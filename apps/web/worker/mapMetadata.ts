import { placeName } from "../shared/mapLinks.js";
import { placePoint } from "./mapGeo.ts";
import { mapImage } from "../shared/mapImage.js";

// Read only the public preview in the document head. Never evaluate page scripts.
async function readHead(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let remaining = 64 * 1024;
  let head = "";
  try {
    while (remaining > 0) {
      const { value, done } = await reader.read();
      if (done) break;
      head += decoder.decode(value.subarray(0, remaining), { stream: true });
      remaining -= value.byteLength;
      const end = head.search(/<\/head\s*>|<body\b/i);
      if (end >= 0) return head.slice(0, end);
    }
    return head;
  } finally {
    await reader.cancel().catch(() => {});
  }
}

const entities: Record<string, string> = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: " ",
};

function plain(value: string) {
  return value
    .replace(
      /&(amp|quot|apos|lt|gt|nbsp|#\d{1,7}|#x[\da-f]{1,6});/gi,
      (_, key: string) => {
        if (!key.startsWith("#")) return entities[key.toLowerCase()];
        const n =
          key[1].toLowerCase() === "x"
            ? parseInt(key.slice(2), 16)
            : Number(key.slice(1));
        return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
      },
    )
    .replace(/\s+/g, " ")
    .trim();
}

function restaurantName(raw: string) {
  if (raw.length > 512) return;
  const name = plain(raw)
    .replace(/^(?:네이버 지도|카카오맵)\s*[-:|]\s*/, "")
    .replace(
      /\s*[-:|·]\s*(?:네이버(?: 지도| 플레이스)?|카카오맵|KakaoMap)$/i,
      "",
    )
    .trim();
  if (
    /^(?:네이버|NAVER(?: Map| Place)?|KakaoMap|Forbidden|Access Denied|Error)$/i.test(
      name,
    ) ||
    /로그인|오류(?:$|\s|가 발생)|접근이 제한|잠시 후|페이지를 찾/.test(name)
  )
    return;
  return placeName(name) || undefined;
}

function streetAddress(raw: string) {
  const text = plain(raw).replace(/^(?:도로명(?:주소)?|주소|위치)\s*:?\s*/, "");
  const address = text.split(/\s+[|·]\s+/)[0];
  if (
    address.length <= 160 &&
    !/[<>]|https?:/i.test(address) &&
    /^(?:서울|경기|인천|강원|충[남북]|충청|대전|경[남북]|경상|울산|대구|부산|전[남북]|전라|광주|제주|세종)\S*\s+[^<>]+(?:로|길|동|리|가|읍|면)\s*\d/.test(
      address,
    )
  )
    return address;
}

export async function mapMetadata(response: Response, provider: string) {
  const head = (await readHead(response)).replace(/<!--[\s\S]*?(?:-->|$)/g, "");
  const markup = head.replace(/<script\b[\s\S]*?(?:<\/script\s*>|$)/gi, "");
  const meta = new Map<string, string>();
  for (const [tag] of markup.matchAll(/<meta\b[^>]{1,2048}>/gi)) {
    const attrs = new Map<string, string>();
    for (const [, key, value] of tag.matchAll(
      /\s(property|name|content)\s*=\s*("[^"]*"|'[^']*')/gi,
    )) {
      attrs.set(key.toLowerCase(), value.slice(1, -1));
    }
    const key = (attrs.get("property") || attrs.get("name"))?.toLowerCase();
    const value = attrs.get("content");
    if (!key || !value || meta.has(key)) continue;
    if (key === "og:image" || key === "og:image:secure_url") {
      const image = mapImage(plain(value), provider);
      if (image) meta.set(key, image);
    } else {
      meta.set(key, value);
    }
  }
  const title =
    meta.get("og:title") ||
    markup.match(/<title\b[^>]*>([^<]*)<\/title>/i)?.[1] ||
    "";
  const description =
    meta.get("og:description") || meta.get("description") || "";
  const point = placePoint(head, meta);
  return {
    ...(point && { point }),
    name: restaurantName(title),
    address: streetAddress(description),
    image: meta.get("og:image:secure_url") || meta.get("og:image"),
  };
}
