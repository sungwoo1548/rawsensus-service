export const editions = [
  {
    name: "단골 매거진",
    path: "press",
    labels: ["오늘의 특집", "원고 쓰기", "내 서재", "입맛 사전"],
  },
  {
    name: "동네 산책",
    path: "walk",
    labels: ["식당 지도", "방문 기록", "내 발자취", "동네 취향"],
  },
  {
    name: "사진 수첩",
    path: "album",
    labels: ["사진 감상", "사진과 캡션", "나의 앨범", "감각별 사진"],
  },
  {
    name: "입맛 연구실",
    path: "lab",
    labels: ["맛 탐색", "감각 측정", "시식 표본", "내 입맛 분석"],
  },
  {
    name: "단골 문답",
    path: "chat",
    labels: ["오늘의 대화", "문답으로 기록", "대화함", "취향 문답"],
  },
];
export const walks = [
  {
    name: "한입 핀",
    path: "photos",
    labels: ["사진으로 고르기", "한 장 남기기", "내 사진첩", "식감별 사진"],
  },
  {
    name: "산책 코스",
    path: "course",
    labels: ["코스 짜기", "경유지 기록", "산책 일지", "취향별 코스"],
  },
  {
    name: "가까운 한 끼",
    path: "nearby",
    labels: ["거리순 탐색", "빠른 기록", "식당별 기록", "입맛과 거리"],
  },
  {
    name: "입맛 지도",
    path: "flavor",
    labels: ["맛으로 찾기", "감각 기록", "맛별 모음", "내 입맛 분석"],
  },
  {
    name: "단골 여권",
    path: "passport",
    labels: ["단골 찾기", "방문 도장", "내 여권", "단골 취향"],
  },
];
export const screens = ["home", "write", "library", "taste"];
export const titles = ["첫 화면", "식사 기록", "내 식사", "취향"];
export function activeScreen() {
  return location.hash.slice(1) || "home";
}
