import { useEffect, useState } from "react";
import { get, set, del } from "idb-keyval";
import { callApi, dataUrl, photoId } from "../../sync/api";
import { localRecordId } from "../../meals/recordId";
import { prefix } from "./rows";

export function dropPhoto(user, picture) {
  if (picture?.startsWith(prefix)) del(photoId(user, picture)).catch(() => {});
}

export async function saveImage(user, entry, previous) {
  const next = { ...entry, picture: "", time: entry.time ?? Date.now() };
  if (entry.img?.startsWith("data:image/")) {
    next.picture =
      (previous?.img === entry.img && previous.picture) ||
      prefix + localRecordId();
    await set(photoId(user, next.picture), entry.img);
    next.img = "";
  }
  return next;
}

async function load(user, { id, picture }, signal) {
  const key = photoId(user, picture);
  const cached = await get(key).catch(() => null);
  if (cached || !user) return cached;
  const url =
    "guide/" +
    encodeURIComponent(id) +
    "/photo?key=" +
    encodeURIComponent(picture.slice(prefix.length));
  const photo = await dataUrl(await callApi(user, url, {}, signal));
  if (!signal.aborted) await set(key, photo).catch(() => {});
  return photo;
}

export function usePhotos(entries, user) {
  const [photos, display] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const active = new Set(entries.map((e) => e.picture).filter(Boolean));
    display((old) =>
      Object.fromEntries(
        Object.entries(old).filter(([key]) => active.has(key)),
      ),
    );
    const todo = entries.filter(
      (e) => e.picture?.startsWith(prefix) && !photos[e.picture],
    );
    const run = async () => {
      while (todo.length && !signal.aborted) {
        const entry = todo.shift();
        const image = await load(user, entry, signal).catch(() => "");
        if (!signal.aborted)
          display((prior) => ({ ...prior, [entry.picture]: image || "" }));
      }
    };
    const size = Math.min(todo.length, 4);
    for (let i = 0; i < size; i++) void run();
    return () => controller.abort();
  }, [entries, user]);
  return entries.map((entry) => ({
    ...entry,
    img: entry.img || photos[entry.picture] || "",
    loadingPhoto: !!entry.picture && !(entry.picture in photos),
    missingPhoto:
      !!entry.picture && entry.picture in photos && !photos[entry.picture],
  }));
}

export async function pushRow(
  user,
  { key, version, data, previousPhoto },
  signal,
) {
  const body = new FormData();
  body.append("payload", JSON.stringify({ key, version, data }));
  if (data?.photoKey && data.photoKey !== previousPhoto) {
    const src = await get(photoId(user, prefix + data.photoKey));
    if (!src?.startsWith("data:image/jpeg;base64,"))
      throw Object.assign(new Error("missing photo"), { status: 422 });
    const bytes = Uint8Array.from(atob(src.split(",")[1]), (c) =>
      c.charCodeAt(0),
    );
    body.append(
      "photo",
      new Blob([bytes], { type: "image/jpeg" }),
      "guide.jpg",
    );
  }
  return callApi(user, "guide", { method: "PUT", body }, signal);
}
