import { useEffect, useState } from "react";
import { mapLink } from "../../../shared/mapLinks";
import { validPoint } from "../../../shared/mapPoint";
import { mapPreview } from "../meals/mapPaste";
import { journalKey } from "../meals/storage";
import { useAccount } from "../sync/AccountContext";

function read(key) {
  try {
    return new Map(JSON.parse(localStorage.getItem(key)) || []);
  } catch {
    return new Map();
  }
}
const identity = (g) =>
  JSON.stringify([g.name, g.address, g.info?.url, g.address ? null : g.point]);

export default function usePlacePins(locations) {
  const { user } = useAccount();
  const key = "rawsensus:pins:v1:" + journalKey(user);
  const [pins, set] = useState(() => read(key));
  const [resolved, update] = useState({});
  const urls = JSON.stringify([
    ...new Set(
      locations
        .filter((g) => !g.point && !pins.has(identity(g)) && g.info?.url)
        .map((g) => g.info.url),
    ),
  ]);
  useEffect(() => {
    const refresh = (e) => {
      if (!e.key || e.key === key) set(read(key));
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [key]);
  // Older meals may only have a provider URL. No private notes or address
  // text leave the browser when checking their public place metadata.
  useEffect(() => {
    let disposed = false;
    let pending;
    async function lookup() {
      for (const url of JSON.parse(urls).slice(0, 15)) {
        const link = mapLink(url);
        if (!link || link.name) continue;
        pending = new AbortController();
        const timer = setTimeout(() => pending.abort(), 6000);
        try {
          const { data } = await mapPreview(link, pending.signal);
          if (!disposed && validPoint(data.point))
            update((last) => ({ ...last, [url]: data.point }));
        } catch {
          // A missing provider location can still be assigned manually.
        } finally {
          clearTimeout(timer);
        }
        if (disposed) break;
      }
    }
    lookup();
    return () => {
      disposed = true;
      pending?.abort();
    };
  }, [urls]);
  function assign(place, point) {
    const next = read(key);
    if (validPoint(point)) next.set(place.pinId, point);
    else next.delete(place.pinId);
    try {
      localStorage.setItem(key, JSON.stringify([...next]));
      set(next);
      return true;
    } catch {
      return false;
    }
  }
  const places = locations.map((g) => {
    const pinId = identity(g);
    const manual = pins.get(pinId);
    const point = validPoint(manual)
      ? manual
      : g.point || resolved[g.info?.url];
    return { ...g, pinId, point, manual: validPoint(manual) };
  });
  return { places, assign };
}
