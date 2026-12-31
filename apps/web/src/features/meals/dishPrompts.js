// Use the dish name to choose questions. Never infer the user's answers.
const fried = {
  signature: "예) 이 튀김옷엔 소금만 살짝",
  memo: "첫 조각은 뭘 찍어 먹어요? 그 조합이 좋은 이유도 궁금해요.",
  discovery: "고기와 튀김옷을 따로 맛보니 어디서 어떤 향이 났어요?",
  aroma: "불과 열",
  ingredients: ["구운 빵가루", "튀김 기름", "돼지고기"],
  texture: "튀김옷에서 속까지, 어떤 순서였나요?",
  finish: "튀김을 삼킨 뒤 어떤 풍미가 남았나요?",
  questions: {
    재료: "고기와 지방의 향이 깨끗한가요?",
    조리: "튀김옷은 바삭하고 속은 촉촉한가요?",
    조화: "소스가 고기의 풍미를 가리지 않나요?",
  },
};
const noodles = {
  signature: "예) 면보다 국물부터 두 숟갈",
  memo: "국물 맛이 달라지도록 나중에 넣는 고명이나 양념이 있나요?",
  discovery: "국물 끝에 남는 향에서 어떤 재료가 떠올랐어요?",
  aroma: "육수·버섯",
  ingredients: ["구운 양파", "쪽파", "후추 향"],
  texture: "면과 고명을 씹을 때 각각 어땠나요?",
  finish: "국물을 삼키고 나서 어떤 맛이 남았나요?",
  questions: {
    재료: "국물에서 어떤 재료의 향이 또렷한가요?",
    조리: "면의 익힘과 탄력이 적당한가요?",
    조화: "국물이 면과 고명에 잘 어울리나요?",
  },
};
const dumplings = {
  signature: "예) 첫 만두는 간장 없이",
  memo: "첫 만두는 어떻게 먹어요? 그렇게 먹어야 느껴지는 맛이 있나요?",
  discovery: "만두를 갈랐을 때 가장 먼저 올라온 향은 뭐였어요?",
  aroma: "풀·향신료",
  ingredients: ["부추", "돼지고기", "마늘"],
  texture: "만두피와 소의 식감은 어떻게 다른가요?",
  finish: "만두소의 어떤 풍미가 오래 남았나요?",
  questions: {
    재료: "만두소에서 재료의 향이 또렷한가요?",
    조리: "피의 두께와 속의 익힘이 적당한가요?",
    조화: "피와 소의 비율이 어울리나요?",
  },
};
export function dishPrompts(name) {
  const dish = name.replace(/\s/g, "");
  if (/돈[가까카][스쓰]|돈카츠|등심카츠|안심카츠|로스카츠|히레카츠/.test(dish))
    return fried;
  if (/만두|교자|딤섬/.test(dish) && !/만두국|만둣국|만두전골/.test(dish))
    return dumplings;
  if (
    /쌀국수|칼국수|잔치국수|라멘|우동|라면|곰탕면/.test(dish) &&
    !/비빔|볶음|짜장|냉우동/.test(dish)
  )
    return /매운|얼큰|매콤|매움/.test(dish)
      ? {
          ...noodles,
          spicy: true,
          ingredients: ["고추기름", "팔각", "구운 양파"],
        }
      : noodles;
  return {
    signature: "예) 갈비 한 점에 배 한 조각",
    memo: "처음 온 친구에게 어떤 메뉴를 어떻게 먹어보라고 할 건가요?",
    discovery: "한입 먹고 떠오른 뜻밖의 재료나 향이 있나요?",
  };
}
