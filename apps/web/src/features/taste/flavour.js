// Product IDs are shared with the practice catalogue. Keep the order of the original cards.
export const productIds = {
  ramyun: ["shin", "jin-mild", "ansung", "neoguri"],
  drink: ["coke", "pepsi-lime", "chilsung", "fanta-orange"],
  snack: ["pocachip", "honeybutter", "saewookkang", "chocochip"],
};

// Reference IDs identify familiar products, not a ranking of their intensity.
export const dimensions = [
  {
    id: "heat",
    label: "맵기",
    category: "라면",
    question: "라면은 얼마나\n매운 게 좋아요?",
    hint: "국물을",
    references: productIds.ramyun,
    choices: ["덜 맵게", "이 정도로", "더 맵게"],
    suggestions: [
      [0, "매운 양념 대신 버터와 버섯으로 풍미를 낸 리소토예요."],
      [1, "국물 위에 뜬 고추기름을 조금씩 섞어 맵기를 맞춰 보세요."],
      [1, "고추기름의 얼큰한 맛이 먼저 느껴지는 국물이에요."],
    ],
  },
  {
    id: "sweetness",
    label: "단맛",
    category: "탄산음료",
    question: "음료의 단맛은\n어느 정도가 좋아요?",
    hint: "한 모금을",
    references: productIds.drink,
    choices: ["덜 달게", "이 정도로", "더 달게"],
    suggestions: [
      [2, "갈비에 곁들인 소스가 달아요. 소스 없이 훈연한 고기부터 맛보세요."],
      null,
      [2, "달콤한 소스를 곁들여 먹는 훈연 갈비예요."],
    ],
  },
  {
    id: "saltiness",
    label: "짠맛",
    category: "과자",
    question: "과자는 얼마나\n짭짤한 게 좋아요?",
    hint: "한 입을",
    references: productIds.snack.filter((id) => id !== "chocochip"),
    choices: ["덜 짜게", "이 정도로", "더 짭짤하게"],
    suggestions: [
      [3, "간장을 따로 내서 찍는 양으로 간을 맞출 수 있어요."],
      [4, "구운 감자에 곁들인 짭짤한 소스로 간을 조절해 보세요."],
      [4, "구운 감자에 짭짤한 허브 소스를 곁들인 메뉴예요."],
    ],
  },
];
export const directions = ["less", "same", "more"];
export const exceptions = { any: "상관없어요", unknown: "잘 모르겠어요" };
export function describePreference(name, dimension, direction) {
  if (Object.hasOwn(exceptions, direction)) return exceptions[direction];
  if (direction === "same") return name + " 정도";
  return name + "보다 " + dimension.choices[directions.indexOf(direction)];
}

export function tasteSelections(preferences, products) {
  return dimensions.flatMap((dimension, g) => {
    const response = preferences?.[dimension.id];
    if (!response?.direction) return [];
    const i = dimension.references.indexOf(response.anchor);
    if (i < 0) return [];
    const p = products[g][i];
    const meaning = describePreference(p[0], dimension, response.direction);
    // Example menu pairings cover only the default product for each question.
    const direction = directions.indexOf(response.direction);
    const match =
      direction < 0
        ? undefined
        : i === 0
          ? dimension.suggestions[direction]
          : null;
    return [{ dimension, anchor: response.anchor, meaning, match }];
  });
}
