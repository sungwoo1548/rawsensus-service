import { addActivities } from "../sync/activities.js";
import { same } from "../sync/records.js";
import { dimensions } from "../taste/flavour.js";

function hasAnswers(answers) {
  return Object.values(answers ?? {}).some((ids) => ids?.length);
}

function hasPreferences(preferences) {
  return Object.values(preferences ?? {}).some((choice) => choice?.direction);
}

function started(progress) {
  if (!progress) return false;
  return (
    progress.step > 0 ||
    dimensions.some(({ id, references }) => {
      const choice = progress.preferences?.[id];
      return (
        choice?.direction || (choice?.anchor && choice.anchor !== references[0])
      );
    })
  );
}

// A finished questionnaire stores its answers both in history and as the
// current selection. Count that one result once, including legacy surveys.
function tasteCount({ history, answers, tastePreferences }) {
  const results = history.filter(
    (entry) =>
      entry.time &&
      (hasPreferences(entry.preferences) || hasAnswers(entry.answers)),
  );
  const latest = (key) => results.findLast((entry) => entry[key])?.[key];
  let count = results.length;
  if (hasAnswers(answers) && !same(answers, latest("answers"))) count++;
  if (
    hasPreferences(tastePreferences) &&
    !same(tastePreferences, latest("preferences"))
  )
    count++;
  return count;
}

export function guestSummary(record) {
  // Use the same timestamps, IDs and legacy practice fields as sync.
  const entries = new Map();
  addActivities(entries, record);
  const counts = { attempt: 0, draft: 0, comment: 0, heart: 0, bookmark: 0 };
  for (const [key, data] of entries) {
    const [kind] = key.split(":");
    if (data.active === false) continue;
    if (kind === "draft") {
      const d = data.draft;
      if (
        !d ||
        !(d.values?.some(Boolean) || d.note?.trim() || d.condition?.trim())
      )
        continue;
    }
    counts[kind]++;
  }
  const items = [];
  const add = (name, count) => {
    if (count > 0) items.push(name + " " + count + "건");
  };
  add("식사", record.meals.length);
  add("취향 기록", tasteCount(record));
  add("진행 중인 입맛 찾기", Number(started(record.tasteProgress)));
  add("한 입 질문 답변", record.polls?.length);
  add("평가 연습", counts.attempt);
  add("연습 초안", counts.draft);
  add("댓글", counts.comment);
  add("좋아요", counts.heart);
  add("북마크", counts.bookmark);
  return items.join(" · ");
}
