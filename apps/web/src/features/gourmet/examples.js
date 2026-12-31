import { otherDishes } from "./moreMenus";
import { sampleHistory } from "./history/sampleHistory";
import { menus } from "../menuPreview/restaurants";
import { anchorFields } from "./model";

// Local walkthrough only. The individual and survey results are illustrative.
const menu = [
  {
    place: "땀땀",
    name: "매운 소곱창 쌀국수",
    shortName: "곱창 쌀국수",
    vibe: "활기찬 홀 · 혼밥",
    type: "1단계",
    tip: "곱창 두 점을 숙주랑 먼저 드세요. 면을 먹을 때쯤 국물이 확 매워져요.",
    ...anchorFields(0),
    mode: 2,
    votes: [0, 2, 6],
    visits: 4,
    stats: [
      ["매운맛", 4, "강함"],
      ["감칠맛", 5, "아주 진함"],
      ["기름기", 3, "중간"],
    ],
    texture: "탱글함",
    notes: [
      "곱창은 안쪽에 고소한 지방이 남고 끝은 탄력이 있어요.",
      "겉면을 구운 곱창에 아삭한 숙주가 어울려요.",
      "고추기름의 열감이 늦게 쌓여 뒤로 갈수록 육수 향이 약해져요.",
      "면보다 곱창을 먼저 맛보면 구운 향이 선명해요.",
      "두 번 이상 방문한 3명 중 2명이 맵기가 비슷했다고 기록했어요.",
    ],
  },
  {
    place: "정돈 강남점",
    name: "스페셜 등심 돈카츠",
    shortName: "등심 돈카츠",
    vibe: "차분한 편 · 혼밥",
    type: "소스 없이",
    tip: "비계가 붙은 끝 조각엔 소금만 톡. 한 번 더 씹으면 고기에서 단맛이 나요.",
    ...anchorFields(1),
    mode: 0,
    votes: [7, 2, 1],
    visits: 3,
    stats: [
      ["짠맛", 2, "약함"],
      ["고소함", 4, "진함"],
      ["바삭함", 5, "아주 강함"],
    ],
    texture: "바삭함",
    notes: [
      "지방이 붙은 끝과 살코기 중심부의 풍미 차이가 커요.",
      "빵가루가 바삭하게 부서지고 등심은 촉촉해요.",
      "소스를 적게 찍으면 구운 빵의 단맛이 오래 남아요.",
      "두툼한 등심의 부위마다 씹는 맛이 달라요.",
      "재방문한 4명 모두 첫 조각에서 바삭함을 기록했어요.",
    ],
  },
  {
    place: "강남교자 본점",
    name: "교자만두",
    vibe: "북적이는 홀 · 여럿이",
    type: "곁들임 · 간장 없이",
    tip: "첫 알은 간장 찍기 전에 반으로 갈라 보세요. 김이랑 같이 부추 향이 확 올라와요.",
    ...anchorFields(1),
    mode: 1,
    votes: [1, 4, 1],
    visits: 2,
    stats: [
      ["짠맛", 3, "중간"],
      ["부추 향", 4, "진함"],
      ["쫀득함", 4, "강함"],
    ],
    texture: "쫀득함",
    notes: [
      "고기보다 부추의 풋향이 먼저 올라와요.",
      "주름진 부분은 쫄깃하고 가운데 피는 부드러워요.",
      "속에 간이 있어 간장을 많이 찍으면 부추 향이 묻혀요.",
      "반으로 가르면 뜨거운 김과 부추 향이 같이 나요.",
      "재방문 기록이 적어 일관성은 판단을 보류했어요.",
    ],
  },
];
const primary = menu.map((details) => {
  const restaurant = menus.find((m) => m.dish === details.name);
  const { img, point, address, id } = restaurant;
  return {
    ...details,
    history: sampleHistory(details.place),
    img,
    point,
    address,
    id,
    sample: true,
    private: false,
    sponsored: false,
    author: "해솔",
  };
});

export const samples = [...primary, ...otherDishes(primary)];
