import { get, set } from "idb-keyval";

export async function callApi(
  user,
  path,
  init = /** @type {RequestInit} */ ({}),
  signal = undefined,
) {
  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", "Bearer " + token);
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  signal?.addEventListener("abort", abort);
  const timer = setTimeout(abort, 25000);
  try {
    const response = await fetch("/api/" + path, {
      ...init,
      signal: controller.signal,
      headers,
      cache: "no-store",
      redirect: "error",
      credentials: "omit",
    });
    if (!response.ok)
      throw Object.assign(new Error("Journal API"), {
        status: response.status,
      });
    if (response.headers.get("content-type")?.startsWith("image/jpeg"))
      return await response.blob();
    const result = await response.json();
    if (path === "journal") {
      result.supportsMealMap = response.headers.get("X-Meal-Map") === "1";
      result.supportsMealPoint = response.headers.get("X-Meal-Point") === "1";
      result.supportsMealTasting =
        response.headers.get("X-Meal-Tasting") === "1";
    }
    return result;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}

export function photoId(user, key) {
  return user ? ["rawsensus", user.uid, key] : key;
}

async function localPhoto(user, key, legacy) {
  const cached = await get(photoId(user, key));
  if (cached || !user || !legacy) return cached;
  // Pre-sync and explicitly transferred journals used an unscoped random key.
  const original = await get(key);
  if (original) await set(photoId(user, key), original);
  return original;
}

export function dataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

export async function loadPhoto(user, meal, legacy) {
  const local = await localPhoto(user, meal.photoKey, legacy).catch(() => null);
  if (local || !user || meal.localOnly) return local;
  const path =
    "meals/" +
    encodeURIComponent(meal.id) +
    "/photo?key=" +
    encodeURIComponent(meal.photoKey);
  const url = await dataUrl(await callApi(user, path));
  await set(photoId(user, meal.photoKey), url).catch(() => {});
  return url;
}

export async function writeRecord(
  user,
  entry,
  signal,
  supportsMealMap,
  supportsMealTasting = false,
  supportsMealPoint = false,
) {
  const { key, data, version, previousPhoto } = entry;
  if (!key.startsWith("meal:")) {
    const taste = key === "taste";
    return callApi(
      user,
      taste ? "taste" : "activity",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          taste
            ? { data, version }
            : { key, data, version, clearDraftVersion: entry.clear?.version },
        ),
      },
      signal,
    );
  }
  const body = new FormData();
  // The local preview can point at an older Worker that rejects new fields.
  // Omission keeps a server value intact. Only a capable client sends an
  // explicit null when all tasting fields have been cleared.
  const meal = {
    ...data,
    mapInfo:
      supportsMealMap && data.mapInfo
        ? {
            ...data.mapInfo,
            point: supportsMealPoint ? data.mapInfo.point : undefined,
          }
        : undefined,
    tasting: supportsMealTasting ? (data.tasting ?? null) : undefined,
  };
  body.append("payload", JSON.stringify({ data: meal, version }));
  if (data.photoKey && data.photoKey !== previousPhoto) {
    const image = await localPhoto(user, data.photoKey, !version);
    if (
      typeof image !== "string" ||
      !image.startsWith("data:image/jpeg;base64,")
    )
      throw Object.assign(new Error("No local photo"), { status: 422 });
    const bytes = Uint8Array.from(atob(image.split(",")[1]), (c) =>
      c.charCodeAt(0),
    );
    body.append("photo", new Blob([bytes], { type: "image/jpeg" }), "meal.jpg");
  }
  return callApi(
    user,
    "meals/" + encodeURIComponent(data.id),
    { method: "PUT", body },
    signal,
  );
}
