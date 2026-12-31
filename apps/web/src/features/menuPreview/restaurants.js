import pork from "./pictures/jeongdon.webp";
import pho from "./pictures/tamtam.webp";
import dumplings from "./pictures/gyoja.webp";

export const menus = [
  {
    id: "jeongdon",
    // https://findby.co.kr/details/06123-116804166005-st-652b05b98c641f9e38858e67
    point: [37.5039501, 127.0264478],
    name: "정돈 강남점",
    dish: "스페셜 등심 돈카츠",
    address: "서울 강남구 강남대로110길 19-1",
    img: pork,
    source: "https://autoreserve.com/ko/restaurants/WfqyA1Tzfz3F7xYFf4CU",
    prompt:
      "소스를 찍기 전, 튀김옷이 깨지는 순간과 고기를 씹는 순간을 나눠 보세요.",
  },
  {
    id: "tamtam",
    // https://findby.co.kr/details/06129-116804166039-st-652b055e8c641f9e38850bc4
    point: [37.5004166, 127.0279918],
    name: "땀땀",
    dish: "매운 소곱창 쌀국수",
    address: "서울 강남구 강남대로98길 12-5",
    img: pho,
    source: "https://www.diningcode.com/profile.php?rid=DojYc2KkvL0t",
    prompt:
      "국물의 맛과 매운 자극을 따로 느껴 보세요. 매운 느낌은 ‘질감과 무게’에서 골라요.",
  },
  {
    id: "gyoja",
    // https://findby.co.kr/details/06612-116504163030-st-652befc34e0223ae18042b4a
    point: [37.5014848, 127.0242939],
    name: "강남교자 본점",
    dish: "교자만두",
    address: "서울 서초구 강남대로69길 11 2층",
    img: dumplings,
    source: "https://www.diningcode.com/profile.php?rid=vpcggRtezUWy",
    prompt:
      "만두피를 베어 물 때와 만두소를 씹을 때, 어떤 향이 먼저 올라오나요?",
  },
];
