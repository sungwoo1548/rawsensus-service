// Only map photo CDNs may be linked by the browser. For thumbnail services,
// validate the nested photo too, so arbitrary image proxies are not allowed.
function photoUrl(raw) {
  if (
    typeof raw !== "string" ||
    raw.length > 2048 ||
    !/^(?:https?:)?\/\//i.test(raw) ||
    /[\\\s<>]/.test(raw)
  )
    return null;
  const url = new URL(raw.startsWith("//") ? "https:" + raw : raw);
  if (url.username || url.password || url.port) return null;
  url.protocol = "https:";
  url.hash = "";
  const path = decodeURIComponent(url.pathname);
  if (
    /(?:^|[/_.-])(?:logo|favicon|default|no[_-]?(?:image|img)|placeholder|sprite|icon)(?:[/_.-]|$)/i.test(
      path,
    ) ||
    /%2f|%5c|%25/i.test(url.pathname)
  )
    return null;
  return url;
}

function directPhoto(url, provider) {
  const { hostname, pathname, searchParams } = url;
  if (
    [...searchParams.keys()].some((key) => !["type", "original"].includes(key))
  )
    return false;
  if (provider === "naver")
    return (
      /^(?:ldb|naverbooking|pup-review|myplace)-phinf\.pstatic\.net$/.test(
        hostname,
      ) && /^\/\d{6}[\w-]*\/.+/.test(pathname)
    );
  if (provider === "kakao")
    return (
      /^t[1-9]\.kakaocdn\.net$/.test(hostname) &&
      /^\/local\/(?:kakaomapPhoto|place|store)\/.+/.test(pathname)
    );
  return (
    provider === "google" &&
    /^lh[1-9]\.googleusercontent\.com$/.test(hostname) &&
    /^\/(?:p|gps-cs-s|gps-proxy)\/[\w=-]+$/.test(pathname)
  );
}

export function mapImage(raw, provider) {
  try {
    const url = photoUrl(raw);
    if (!url) return "";
    if (directPhoto(url, provider)) return url.href;
    const { hostname, pathname, searchParams } = url;
    const kakao =
      provider === "kakao" &&
      /^img[1-9]\.kakaocdn\.net$/.test(hostname) &&
      /^\/cthumb\/local\/[\w.]+\/?$/.test(pathname);
    const naver =
      provider === "naver" &&
      hostname === "search.pstatic.net" &&
      pathname === "/common/";
    if (!kakao && !naver) return "";
    const key = kakao ? "fname" : "src";
    const allowed = kakao ? [key] : [key, "type", "quality", "autoRotate"];
    if (
      searchParams.getAll(key).length !== 1 ||
      [...searchParams.keys()].some((name) => !allowed.includes(name))
    )
      return "";
    const source = photoUrl(searchParams.get(key));
    return source && directPhoto(source, provider) ? url.href : "";
  } catch {
    return "";
  }
}
