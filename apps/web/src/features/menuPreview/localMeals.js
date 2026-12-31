import { isTasting } from "../../../shared/sensory";
import { menus } from "./restaurants";

const visits = {
  jeongdon: {
    tasting: {
      signature: "끝 조각엔 소금만 톡.",
      lead: "단맛",
      intensity: "은은함",
      support: "감칠맛",
      ingredient: "구운 빵가루, 돼지 등심",
      textures: ["바삭함", "사르르 녹음"],
      finish: "고소함",
      duration: "길게 남음",
    },
    note: "여기선 등심 양 끝부터 챙겨요. 비계 붙은 쪽에만 소금을 살짝 찍어 보세요. 빵가루가 식빵 귀처럼 달고, 씹다 보면 고기에서도 단맛이 나요. #강남역",
    scores: [5, 5, 4, 4, null],
    likes: true,
  },
  tamtam: {
    tasting: {
      signature: "곱창은 먼저, 면은 나중에.",
      lead: "감칠맛",
      nuance: "고기 육수",
      intensity: "뚜렷함",
      aromas: ["구운 마늘"],
      ingredient: "소곱창, 고추기름",
      textures: ["탱글함", "쫀득함"],
      body: "묵직함",
      sensation: "화끈함",
      finish: "알싸함",
      duration: "길게 남음",
    },
    note: "저는 곱창 두 점을 먼저 건져서 숙주랑 같이 먹어요. 그러고 면을 한 젓가락 먹으면 그때부터 국물이 확 매워져요. 첫 숟갈에 속으면 안 돼요. #강남역",
    scores: [4, 4, 3, 5, null],
    likes: false,
  },
  gyoja: {
    tasting: {
      signature: "만두 한 알은 꼭 반으로.",
      lead: "짠맛",
      intensity: "은은함",
      support: "단맛",
      ingredient: "부추, 다진 고기",
      textures: ["쫀득함", "부드러움"],
      body: "가벼움",
      finish: "산뜻함",
      duration: "잠시 남음",
    },
    note: "둘이 가면 한 접시 시켜서 첫 알은 늘 반씩 나눠요. 간장 찍기 전에 반을 가르면 뜨거운 김이랑 같이 부추 향이 확 올라오거든요. #강남역",
    scores: [4, 5, 4, 3, null],
    likes: true,
  },
};

function tastingFor(example, saved) {
  const tasting = structuredClone(example);
  if (!isTasting(saved)) return tasting;
  // A different first taste invalidates the example's nuance and supporting taste.
  if (saved.lead && saved.lead !== tasting.lead) {
    delete tasting.nuance;
    delete tasting.intensity;
    delete tasting.support;
  }
  return { ...tasting, ...structuredClone(saved) };
}

export function createLocalMeals(notes = {}, now = Date.now()) {
  return menus.map(({ id, name, dish, address, point }, index) => {
    const visit = visits[id];
    const saved = notes[id];
    return {
      id: "local-" + id,
      time: now - index * 86400000,
      place: name,
      dish,
      mapInfo: {
        address,
        point: [...point],
        url: `https://map.kakao.com/link/map/${encodeURIComponent(name)},${point.join(",")}`,
      },
      tasting: tastingFor(visit.tasting, saved?.tasting),
      note: saved?.note || visit.note,
      scores: visit.scores.map((score, i) => saved?.scores?.[i] ?? score),
      likes: visit.likes,
      publicAuthor: "나",
      photoKey: null,
    };
  });
}

// Refresh only the untouched first-edition demo copy. User edits and
// the separate tasting exercises keep their original wording.
const firstEdition = {
  jeongdon: {
    signature: "한 조각에 담긴 두 가지 단맛",
    note: "빵가루에서 식빵 가장자리 같은 단맛이 먼저 났다. 비계가 붙은 쪽은 씹을수록 달큰해서 마지막 한 점은 소금만 찍었다.",
  },
  tamtam: {
    signature: "국물은 한 박자 늦게 맵다",
    note: "첫 숟갈엔 곱창의 고소한 기름 맛이 앞섰다. 면을 두어 젓가락 먹고 나니 매운 기운이 쌓여서 다음엔 한 단계 낮춰 보고 싶다.",
  },
  gyoja: {
    signature: "마지막 한 알은 간장 없이",
    note: "얇은 피는 금방 풀리는데 주름 잡힌 끝은 제법 쫄깃하다. 간장을 덜어내니 만두소 사이로 부추 향이 또렷해졌다.",
  },
};
export function displayLocalMeal(meal) {
  const id = meal.id.slice("local-".length);
  const original = firstEdition[id];
  const menu = menus.find((item) => item.id === id);
  if (!menu || meal.place !== menu.name || meal.dish !== menu.dish) return meal;
  const current = visits[id];
  return {
    ...meal,
    note: meal.note === original.note ? current.note : meal.note,
    tasting:
      meal.tasting?.signature === original.signature
        ? { ...meal.tasting, signature: current.tasting.signature }
        : meal.tasting,
  };
}
