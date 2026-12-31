import { validPoint } from "../shared/mapPoint.js";
import { fields, integer, reject, timestamp, validKey } from "./validation.ts";

const shared = [
  "time",
  "paidPrice",
  "fairPrice",
  "consistency",
  "satisfaction",
];
const quick = [...shared, "note", "again", "sense"];
const entry = [
  ...shared,
  "id",
  "name",
  "place",
  "venue",
  "series",
  "origin",
  "date",
  "visits",
  "address",
  "point",
  "photoKey",
  "samplePhoto",
  "tip",
  "vibe",
  "type",
  "texture",
  "stats",
  "notes",
  "axis",
  "anchor",
  "answer",
  "words",
  "mode",
  "votes",
  "unanswered",
  "private",
  "sponsored",
  "sample",
  "author",
];

function text(v: unknown, max: number): v is string {
  return typeof v === "string" && v.length <= max && !v.includes("\0");
}

function texts(v: unknown, length: number, max: number) {
  return (
    Array.isArray(v) && v.length === length && v.every((x) => text(x, max))
  );
}

function validDate(v: unknown) {
  if (!text(v, 10) || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const date = new Date(v);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(v);
}

function values(d: Record<string, unknown>) {
  if (
    !timestamp(d.time) ||
    ![d.paidPrice, d.fairPrice].every(
      (x) => x == null || integer(x, 0, 999999999),
    ) ||
    (d.consistency != null && !integer(d.consistency, 1, 4)) ||
    (d.satisfaction != null && !integer(d.satisfaction, 1, 5))
  )
    reject();
  return d.time;
}

function rating(data: unknown, latest: boolean) {
  if (
    !fields(data, latest ? [...quick, "past"] : quick) ||
    !integer(data.sense, 0, 2) ||
    !integer(data.again, 0, 2) ||
    !text(data.note, 140)
  )
    reject();
  return values(data);
}

function stat(v: unknown) {
  return (
    Array.isArray(v) &&
    (v.length === 2 || v.length === 3) &&
    text(v[0], 40) &&
    integer(v[1], 1, 5) &&
    (v.length === 2 || text(v[2], 40))
  );
}

export function guideFields(key: unknown, data: unknown) {
  if (typeof key !== "string") reject();
  const match = /^(entry|rating):(.+)$/.exec(key);
  if (!match || !validKey(match[2])) reject();
  if (data === null) return { key, time: 0, photoKey: null };
  if (match[1] === "rating") {
    const time = rating(data, true);
    const { past } = data as { past?: unknown };
    if (past !== undefined) {
      if (!Array.isArray(past)) reject();
      past.forEach((row) => rating(row, false));
    }
    return { key, time, photoKey: null };
  }

  if (
    !fields(data, entry) ||
    data.id !== match[2] ||
    data.sample !== false ||
    data.author !== "나" ||
    !text(data.name, 80) ||
    !data.name.trim() ||
    !text(data.place, 80) ||
    !data.place.trim() ||
    !validDate(data.date) ||
    !integer(data.visits, 1, 1000000) ||
    (data.venue !== undefined && !text(data.venue, 2048)) ||
    (data.origin !== undefined && !validKey(data.origin)) ||
    (data.series !== undefined && !validKey(data.series)) ||
    !text(data.address, 160) ||
    (data.point != null && !validPoint(data.point)) ||
    (data.photoKey !== null && !validKey(data.photoKey)) ||
    (data.samplePhoto !== undefined && typeof data.samplePhoto !== "boolean") ||
    (data.samplePhoto && (!data.origin || data.photoKey !== null)) ||
    !text(data.tip, 140) ||
    !text(data.vibe, 40) ||
    !text(data.type, 40) ||
    !text(data.texture, 40) ||
    !texts(data.notes, 5, 240) ||
    !Array.isArray(data.stats) ||
    data.stats.length > 48 ||
    !data.stats.every(stat) ||
    (data.axis !== "짠맛" && data.axis !== "맵기") ||
    !text(data.anchor, 40) ||
    !texts(data.answer, 3, 40) ||
    !texts(data.words, 3, 40) ||
    !integer(data.mode, 0, 2) ||
    !Array.isArray(data.votes) ||
    data.votes.length !== 3 ||
    !data.votes.every((v) => integer(v, 0, 1)) ||
    ![data.unanswered, data.sponsored, data.private].every(
      (x) => typeof x === "boolean",
    )
  )
    reject();
  return { key, time: values(data), photoKey: data.photoKey };
}
