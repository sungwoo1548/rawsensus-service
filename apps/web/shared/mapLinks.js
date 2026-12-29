// Normalize a shared location to a fixed map host. Never pass arbitrary
// pasted URLs, search history, route origins, or tracking parameters upstream.
export const mapNames = {
  naver: "네이버 지도",
  kakao: "카카오맵",
  google: "Google 지도",
};

export function placeName(value) {
  if (typeof value !== "string") return "";
  const name = value.trim().replace(/\s+/g, " ");
  if (
    name.length > 80 ||
    /(?:https?:|www\.|[<>]|^[@+\d., -]+$|^[-+]?\d+\.\d+\s*,)/i.test(name) ||
    /^(?:네이버 ?지도|네이버 플레이스|카카오맵|Google Maps|구글 ?지도)$/i.test(
      name,
    )
  )
    return "";
  return name;
}

function googlePlace(url) {
  const path = url.pathname.match(/^\/maps\/place\/([^/]+)/)?.[1];
  const term = path
    ? decodeURIComponent(path.replaceAll("+", " "))
    : url.searchParams.get("query") || url.searchParams.get("q");
  if (!term || term.length > 240) return null;
  const [first, ...rest] = term.split(/,\s*/);
  const name = placeName(first);
  if (!name) return null;
  const params = new URLSearchParams({ api: "1", query: term });
  const id = url.searchParams.get("query_place_id");
  if (id && /^[\w-]{1,128}$/.test(id)) params.set("query_place_id", id);
  return {
    url: "https://www.google.com/maps/search/?" + params,
    provider: "google",
    short: false,
    name,
    address: rest.join(", ").slice(0, 160),
  };
}

function kakaoPin(part) {
  const match = /^(.+),(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/.exec(
    decodeURIComponent(part),
  );
  const name = placeName(match?.[1]);
  if (!name || Math.abs(+match[2]) > 90 || Math.abs(+match[3]) > 180)
    return null;
  return {
    url: `https://map.kakao.com/link/map/${encodeURIComponent(name)},${match[2]},${match[3]}`,
    provider: "kakao",
    short: false,
    name,
    address: "",
  };
}

export function mapLink(raw) {
  if (
    typeof raw !== "string" ||
    raw.length > 8192 ||
    !/^https?:\/\//i.test(raw)
  )
    return null;
  try {
    const url = new URL(raw);
    if (url.username || url.password || url.port || raw.includes("\\"))
      return null;
    const { hostname: host, pathname: path, searchParams: query } = url;
    const blank = { name: "", address: "" };
    const short = (provider, key) =>
      key && /^[\w-]{3,64}$/.test(key)
        ? {
            provider,
            short: true,
            ...blank,
            url: `https://${host}/${host === "goo.gl" ? "maps/" : ""}${key}`,
          }
        : null;
    const code = path.slice(1).replace(/\/$/, "");
    if (host === "naver.me") return short("naver", code);
    if (host === "kko.to") return short("kakao", code);
    if (host === "maps.app.goo.gl") return short("google", code);
    if (host === "goo.gl" && code.startsWith("maps/"))
      return short("google", code.slice(5));
    if (
      /^(?:www\.|maps\.)?google\.(?:com|co\.kr)$/.test(host) &&
      (/^\/maps\/(?:place|search)(?:\/|$)/.test(path) ||
        /^\/maps\/?$/.test(path) ||
        (host.startsWith("maps.") && path === "/"))
    )
      return googlePlace(url);

    if (host === "map.kakao.com" || host === "place.map.kakao.com") {
      const id =
        host === "place.map.kakao.com"
          ? code
          : code.startsWith("link/map/")
            ? code.slice(9)
            : query.get("itemId");
      if (id && /^\d{1,20}$/.test(id))
        return {
          provider: "kakao",
          short: false,
          ...blank,
          url: "https://place.map.kakao.com/" + id,
        };
      return id && code.startsWith("link/map/") ? kakaoPin(id) : null;
    }

    let id;
    if (/^(?:m\.|pcmap\.)?place\.naver\.com$/.test(host)) {
      id =
        path === "/share"
          ? query.get("id")
          : /^\/(?:place|restaurant|cafe)\/(\d+)(?:\/|$)/.exec(path)?.[1];
    } else if (/^(?:m\.)?map\.naver\.com$/.test(host)) {
      id =
        /\/place\/(\d+)(?:\/|$)/.exec(path)?.[1] ||
        query.get("entryPlaceId") ||
        (path === "/local/siteview.naver" && query.get("code"));
    }
    return id && /^\d{1,20}$/.test(id)
      ? {
          provider: "naver",
          short: false,
          ...blank,
          url: `https://m.place.naver.com/restaurant/${id}/home`,
        }
      : null;
  } catch {
    return null;
  }
}
