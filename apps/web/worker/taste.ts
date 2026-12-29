import {
  dimensions,
  directions,
  exceptions,
} from "../src/features/taste/flavour.js";
import {
  fields,
  integer,
  json,
  payload,
  readBody,
  reject,
  timestamp,
} from "./validation.ts";

const choices = new Set([...directions, ...Object.keys(exceptions)]);
const groups = ["0", "1", "2"];

function preferences(value: unknown) {
  if (
    !fields(
      value,
      dimensions.map((d) => d.id),
    )
  )
    return false;
  return dimensions.every(({ id, references }) => {
    if (!Object.hasOwn(value, id)) return true;
    const answer = value[id];
    return (
      fields(answer, ["anchor", "direction"]) &&
      typeof answer.anchor === "string" &&
      references.includes(answer.anchor) &&
      (answer.direction === null ||
        (typeof answer.direction === "string" && choices.has(answer.direction)))
    );
  });
}

function answers(value: unknown) {
  return (
    fields(value, groups) &&
    Object.values(value).every(
      (ids) =>
        Array.isArray(ids) &&
        ids.length <= 4 &&
        ids.every((id) => integer(id, -2, 3)),
    )
  );
}

function historyEntry(entry: unknown) {
  if (
    !fields(entry, ["variant", "time", "answers", "preferences"]) ||
    !timestamp(entry.time)
  )
    return false;
  return entry.variant === "reference-v1"
    ? !("answers" in entry) && preferences(entry.preferences)
    : !("preferences" in entry) &&
        integer(entry.variant, 0, 2) &&
        answers(entry.answers);
}

function poll(entry: unknown, index: number) {
  return (
    fields(entry, ["q", "value", "time"]) &&
    entry.q === index &&
    timestamp(entry.time) &&
    typeof entry.value === "string" &&
    !!entry.value.trim() &&
    entry.value.length <= 80
  );
}

function validProfile(profile: unknown) {
  if (
    !fields(profile, [
      "answers",
      "history",
      "polls",
      "tastePreferences",
      "tasteProgress",
    ])
  )
    return false;
  const { history, polls, tastePreferences, tasteProgress } = profile;
  return (
    ("answers" in profile ? answers(profile.answers) : true) &&
    (history === undefined ||
      (Array.isArray(history) && history.every(historyEntry))) &&
    (polls === undefined ||
      (Array.isArray(polls) && polls.length <= 3 && polls.every(poll))) &&
    (tastePreferences == null || preferences(tastePreferences)) &&
    (tasteProgress == null ||
      (fields(tasteProgress, ["step", "preferences"]) &&
        integer(tasteProgress.step, 0, dimensions.length - 1) &&
        preferences(tasteProgress.preferences)))
  );
}

export async function putTaste(request: Request, db: D1Database, uid: string) {
  const body = await readBody(request, "application/json", 512 * 1024);
  const { version, data } = payload(await body.text());
  if (!validProfile(data)) reject();

  const record = JSON.stringify(data);
  const statement =
    version === 0
      ? db
          .prepare(
            "INSERT INTO taste_profiles (uid, data) VALUES (?, ?) ON CONFLICT (uid) DO NOTHING",
          )
          .bind(uid, record)
      : db
          .prepare(
            `UPDATE taste_profiles SET data = ?, version = version + 1, updated_at = unixepoch()
                 WHERE uid = ? AND version = ?`,
          )
          .bind(record, uid, version);
  const result = await statement.run();
  if (result.meta.changes !== 1) reject(409, "version_conflict");
  return json({ version: version + 1 });
}
