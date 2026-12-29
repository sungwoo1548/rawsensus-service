import { exercises } from "../src/features/practice/practiceCatalog.js";
import {
  fields,
  integer,
  json,
  payload,
  readBody,
  reject,
  timestamp,
  validKey,
} from "./validation.ts";

function text(value: unknown, limit: number) {
  return typeof value === "string" && value.length <= limit && !!value.trim();
}

function practice(product: string, value: unknown, draft: boolean) {
  const group = exercises.find((item) => item.id === product)?.group;
  if (!group) return false;
  if (draft && value === null) return true;
  if (!fields(value, [draft ? "step" : "time", "condition", "values", "note"]))
    return false;
  const { condition, values, note, step, time } = value;
  return (
    (draft ? integer(step, 0, 1) : timestamp(time)) &&
    typeof condition === "string" &&
    (condition === "" || group.conditions.includes(condition)) &&
    Array.isArray(values) &&
    values.length === group.traits.length &&
    values.every(
      (score) => (step === 0 && score === null) || integer(score, 1, 5),
    ) &&
    typeof note === "string" &&
    note.length <= 400 &&
    (draft || !!note.trim())
  );
}

function validActivity(key: string, data: unknown) {
  const parts = key.split(":");
  if (!parts.every(validKey)) return false;
  const [kind, target] = parts;
  switch (kind) {
    case "heart":
    case "bookmark":
      return (
        parts.length === 2 &&
        fields(data, ["active"]) &&
        typeof data.active === "boolean"
      );
    case "comment":
      return (
        parts.length === 3 &&
        fields(data, ["author", "text", "time"]) &&
        text(data.author, 256) &&
        text(data.text, 300) &&
        timestamp(data.time)
      );
    case "draft":
      return (
        parts.length === 2 &&
        fields(data, ["draft"]) &&
        practice(target, data.draft, true)
      );
    case "attempt":
      return parts.length === 3 && practice(target, data, false);
    default:
      return false;
  }
}

export async function putActivity(
  request: Request,
  db: D1Database,
  uid: string,
) {
  const body = await readBody(request, "application/json", 8 * 1024);
  const { key, version, data, clearDraftVersion } = payload(
    await body.text(),
    true,
  );
  if (typeof key !== "string" || !validActivity(key, data)) reject();

  const record = JSON.stringify(data);
  if (clearDraftVersion !== undefined) {
    if (
      !key.startsWith("attempt:") ||
      version !== 0 ||
      !integer(clearDraftVersion, 0, Number.MAX_SAFE_INTEGER - 1)
    )
      reject();
    // The attempt and the draft are one save. Either both preconditions
    // hold or neither row changes, including on a retry after a lost reply.
    const draftKey = "draft:" + key.split(":")[1];
    const result = await db
      .prepare(
        `WITH pair(activity_key, data) AS (VALUES (?2, ?3), (?4, '{"draft":null}'))
       INSERT INTO journal_activities (uid, activity_key, data)
       SELECT ?1, activity_key, data FROM pair
       WHERE NOT EXISTS (
         SELECT 1 FROM journal_activities WHERE uid = ?1 AND activity_key = ?2
       ) AND COALESCE((
         SELECT version FROM journal_activities WHERE uid = ?1 AND activity_key = ?4
       ), 0) = ?5
       ON CONFLICT (uid, activity_key) DO UPDATE SET
         data = excluded.data, version = version + 1, updated_at = unixepoch()`,
      )
      .bind(uid, key, record, draftKey, clearDraftVersion)
      .run();
    if (result.meta.changes !== 2) reject(409, "version_conflict");
    return json({ version: 1, draftVersion: clearDraftVersion + 1 });
  }
  const statement =
    version === 0
      ? db
          .prepare(
            `INSERT INTO journal_activities (uid, activity_key, data) VALUES (?, ?, ?)
             ON CONFLICT (uid, activity_key) DO NOTHING`,
          )
          .bind(uid, key, record)
      : db
          .prepare(
            `UPDATE journal_activities SET data = ?, version = version + 1, updated_at = unixepoch()
             WHERE uid = ? AND activity_key = ? AND version = ?`,
          )
          .bind(record, uid, key, version);
  const result = await statement.run();
  if (result.meta.changes !== 1) reject(409, "version_conflict");
  return json({ version: version + 1 });
}
