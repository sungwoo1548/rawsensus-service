// Sensory observations describe the food. They never contribute to a quality score.
export const nuances = {
  단맛: ["배", "꿀", "조청", "구운 양파", "캐러멜"],
  산미: ["레몬", "풋사과", "토마토", "식초", "익은 김치"],
  짠맛: ["천일염", "간장", "젓갈", "올리브", "치즈"],
  감칠맛: ["다시마", "표고", "멸치 육수", "고기 육수", "숙성 치즈"],
  쓴맛: ["쑥", "자몽 껍질", "녹차", "카카오", "진한 커피"],
};
export const families = {
  "불과 열": [
    "숯불",
    "구운 대파",
    "누룽지",
    "갈색 버터",
    "구운 마늘",
    "볶은 원두",
  ],
  "과일·꽃": ["유자 껍질", "레몬", "매실", "복숭아", "배", "재스민"],
  "풀·향신료": ["깻잎", "미나리", "바질", "생강", "후추", "산초"],
  "견과·곡물": ["볶은 참깨", "들기름", "땅콩", "잣", "보리", "메밀"],
  "숙성·발효": ["된장", "간장", "고추장", "묵은지", "치즈", "요거트"],
  "육수·버섯": ["사골", "닭 육수", "가쓰오부시", "다시마", "표고", "송이"],
};
const tastes = Object.keys(nuances);
export const options = {
  lead: tastes,
  intensity: ["은은함", "뚜렷함", "강렬함"],
  support: tastes,
  aromas: Object.values(families).flat(),
  textures: [
    "바삭함",
    "아삭함",
    "탱글함",
    "쫀득함",
    "포슬함",
    "부드러움",
    "꾸덕함",
    "사르르 녹음",
  ],
  body: ["가벼움", "중간", "묵직함"],
  sensation: ["알싸함", "화끈함", "얼얼함", "떫음", "청량함", "톡 쏨"],
  finish: [...tastes, "고소함", "불향", "알싸함", "산뜻함", "기름짐"],
  duration: ["금세 사라짐", "잠시 남음", "길게 남음"],
};
export const limits = { signature: 40, ingredient: 24, aromas: 3, textures: 2 };

function validField(key, value, lead) {
  if (key === "signature" || key === "ingredient")
    return (
      typeof value === "string" &&
      value.length > 0 &&
      value.length <= limits[key] &&
      value === value.trim() &&
      !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value)
    );
  if (key === "aromas" || key === "textures")
    return (
      Array.isArray(value) &&
      value.length > 0 &&
      value.length <= limits[key] &&
      new Set(value).size === value.length &&
      value.every((word) => options[key].includes(word))
    );
  if (typeof value !== "string") return false;
  if (key === "nuance")
    return tastes.includes(lead) && nuances[lead].includes(value);
  if (key === "support" && value === lead) return false;
  if ((key === "support" || key === "intensity") && !tastes.includes(lead))
    return false;
  return Object.hasOwn(options, key) && options[key].includes(value);
}

export function isTasting(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const fields = Object.entries(value);
  return (
    fields.length > 0 &&
    fields.every(([key, item]) => validField(key, item, value.lead))
  );
}

export function tastingText(tasting) {
  if (!tasting) return "";
  return Object.values(tasting).flat().filter(Boolean).join(" · ");
}
