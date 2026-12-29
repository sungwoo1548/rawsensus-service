import { productIds } from "../taste/flavour.js";
import { practiceGroups } from "./practiceGroups.js";
export { practiceGroups };

const authors = [
  { name: "면러버", avatar: 1 },
  { name: "불과 소금", avatar: 2 },
  { name: "오후 한 끼", avatar: 4 },
];

export const exercises = practiceGroups.flatMap((group) =>
  productIds[group.id].map((id, index) => {
    const notes = group.notes[id];
    return {
      id,
      group,
      index,
      ...notes,
      examples: notes.examples.map((sample, i) => ({
        ...sample,
        ...authors[i],
      })),
    };
  }),
);
export const firstPracticePoints = 5;
export function practiceRecords(data) {
  return (
    data.practices ?? (data.shinPractice ? { shin: data.shinPractice } : {})
  );
}
export function practiceStats(data) {
  const records = practiceRecords(data);
  let completed = 0,
    count = 0,
    drafts = 0;
  for (const { id } of exercises) {
    const record = records[id];
    if (record?.draft) drafts++;
    if (record?.attempts?.length) {
      completed++;
      count += record.attempts.length;
    }
  }
  return { completed, count, drafts, points: completed * firstPracticePoints };
}
