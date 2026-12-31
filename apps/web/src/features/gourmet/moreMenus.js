import { anchorFields } from "./model";
import brisket from "../menuPreview/pictures/brisket.webp";
import fillet from "../menuPreview/pictures/fillet.webp";
import kalguksu from "../menuPreview/pictures/kalguksu.webp";
import { day } from "./history/visits";

// These extra dishes and generated photos are local examples.
const more = [
  {
    name: "양지 쌀국수",
    type: "고수 따로",
    texture: "부드러움",
    tip: "라임은 반쯤 먹고 넣어 봐요. 처음엔 양지의 단맛이, 나중엔 산뜻한 향이 남아요.",
    notes: [
      "얇은 양지에서 육향이 올라와요.",
      "면이 가늘고 부드러워요.",
      "라임을 넣으면 짠맛이 덜 도드라져요.",
      "국물에서 은은한 단맛이 나요.",
    ],
    stats: [
      ["짠맛", 3, "중간"],
      ["감칠맛", 4, "진함"],
    ],
  },
  {
    name: "안심 돈카츠",
    type: "소금 따로",
    texture: "촉촉함",
    tip: "가운데 한 점을 먼저 드세요. 겉이 바삭한 동안에 안쪽 결이 부드럽게 풀려요.",
    notes: [
      "고기 결이 곱고 지방이 적어요.",
      "얇은 튀김옷 안에 수분이 남아요.",
      "소금 한 알로 충분했어요.",
      "부위마다 익힘이 고르게 느껴져요.",
    ],
    stats: [
      ["짠맛", 2, "약함"],
      ["바삭함", 4, "강함"],
    ],
  },
  {
    name: "칼국수",
    type: "양념 따로",
    texture: "매끈함",
    tip: "김치를 올리기 전에 국물에 풀어진 고기부터 한 숟갈 떠 보세요.",
    notes: [
      "다진 고기의 향이 진해요.",
      "면에 국물이 잘 배어 있어요.",
      "김치를 얹으면 마늘 향이 강해져요.",
      "고기 고명이 국물에 풀려요.",
    ],
    stats: [
      ["짠맛", 3, "중간"],
      ["감칠맛", 4, "진함"],
    ],
  },
];

export function otherDishes(primary) {
  return more.map((dish, i) => {
    const { point, address, place, vibe, id } = primary[i];
    return {
      ...dish,
      point,
      address,
      place,
      vibe,
      id: id + "-second",
      ...anchorFields(1),
      mode: 1,
      votes: [0, 1, 0],
      author: "해솔",
      sample: true,
      private: false,
      sponsored: false,
      visits: 1,
      img: [brisket, fillet, kalguksu][i],
      history: [
        {
          ...dish,
          date: day(Date.now() - 12 * 86400000),
          visits: 1,
          paidPrice: [12000, 18000, 10000][i],
          fairPrice: [13500, 18000, 9500][i],
        },
      ],
      notes: [...dish.notes, "이 메뉴는 아직 한 번만 먹어봤어요."],
    };
  });
}
