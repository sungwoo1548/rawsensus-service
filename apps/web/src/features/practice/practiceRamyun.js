// 관찰 강도 순서 — 국물 향, 맵기, 짠맛, 감칠맛, 면 탄력
export const ramyunNotes = {
  shin: {
    name: "신라면",
    factTitle: "신라면에 청경채가 들어간다는 사실, 알고 계셨나요?",
    fact: "스프에는 건청경채와 건표고버섯, 건파가 들어가요. 다음엔 국물만 마실 때와 건더기를 함께 씹을 때 향이 어떻게 달라지는지 살펴보세요.",
    source:
      "https://m.nongshimmall.com/web/upload/NNEditor/20251110/EC9881EC9691ECA095EBB3B4_EC8BA0EB9DBCEBA9B4EBA980ED8BB0ED8CA9.jpg",
    sourceLabel: "농심 원재료 표시 · 국내 봉지면 120g",
    examples: [
      {
        condition: "기본 조리",
        values: [4, 4, 3, 4, 5],
        note: "첫 모금은 칼칼한데, 면을 씹으니 국물에 가려졌던 고소한 맛이 올라왔다. 면이 끝까지 탱탱했다.",
      },
      {
        condition: "나만의 조리 · 달걀 추가",
        values: [3, 2, 4, 3, 3],
        note: "달걀을 풀자 첫맛이 부드러워졌다. 매운 기운은 금세 가시고 입술에 짭짤한 맛이 남았다.",
      },
      {
        condition: "기본 조리",
        values: [3, 5, 3, 2, 4],
        note: "국물보다 면을 다 먹고 난 뒤가 더 매웠다. 처음에는 코끝이 알싸했고 마지막에는 혀가 얼얼했다.",
      },
    ],
  },
  "jin-mild": {
    name: "진라면 순한맛",
    factTitle: "순한 국물 속에 사골과 양지가 함께 들어가요",
    fact: "오뚜기는 순한맛의 감칠맛을 살리기 위해 사골과 양지로 우린 육수를 써요. 첫 숟갈의 짭짤함이 가신 뒤 어떤 맛이 입안에 남는지 느껴보세요.",
    source: "https://www.otoki.com/pr/news-detail?idx=649",
    sourceLabel: "오뚜기 · 진라면 순한맛의 육수",
    examples: [
      {
        condition: "기본 조리",
        values: [3, 1, 3, 4, 4],
        note: "국물에서 고깃국 같은 향이 은근히 났다. 면을 한 젓가락 삼킨 뒤에도 혀에 그 맛이 남았다.",
      },
      {
        condition: "나만의 조리 · 대파 추가",
        values: [5, 2, 2, 3, 3],
        note: "파를 한 줌 넣었더니 코끝에 알싸한 향이 먼저 왔다. 국물이 식으면서 양파 같은 단맛도 느껴졌다.",
      },
      {
        condition: "기억으로",
        values: [2, 2, 4, 3, 2],
        note: "마지막에 남은 면이 국물을 잔뜩 머금어 부드러웠다. 한입 베어 물면 짭짤한 국물이 배어 나왔다.",
      },
    ],
  },
  ansung: {
    name: "안성탕면",
    factTitle: "안성탕면의 출발점은 장터 우거지 장국이었어요",
    fact: "농심은 장터에서 먹던 우거지 장국을 떠올리며 된장과 소고기 육수로 국물 맛을 냈어요. 국물에서 맡은 구수한 향이 면을 씹을 때도 느껴지는지 살펴보세요.",
    source:
      "https://www.nongshim.com/promotion/notice/press_view?groupCode=003&groupId=688",
    sourceLabel: "농심 · 안성탕면 국물 이야기",
    examples: [
      {
        condition: "기본 조리",
        values: [4, 2, 3, 4, 3],
        note: "김이 오를 때는 된장국처럼 구수했다. 한 숟갈 넘기고 나니 목에 옅은 칼칼함이 남았다.",
      },
      {
        condition: "나만의 조리 · 꼬들하게",
        values: [3, 3, 4, 3, 5],
        note: "살짝 덜 익힌 면은 오독오독 끊겼다. 면에 간이 덜 배서인지 국물만 떠먹을 때 유독 짭짤했다.",
      },
      {
        condition: "나만의 조리 · 밥 추가",
        values: [3, 2, 2, 5, 2],
        note: "푹 익은 면은 혀로도 잘 끊겼다. 남은 국물에 밥을 말아 씹으니 장국 같은 맛이 더 또렷해졌다.",
      },
    ],
  },
  neoguri: {
    name: "얼큰한 너구리",
    factTitle: "네모난 다시마 한 조각은 어디서 왔을까요?",
    fact: "농심은 전남 완도에서 채취해 자연 건조한 다시마를 잘라 너구리에 넣어요. 국물을 한 모금 마신 뒤 다시마를 씹어보세요. 바다 향이 어느 쪽에서 더 선명한가요?",
    source: "https://brand.nongshim.com/neoguri/secret/made",
    sourceLabel: "농심 · 너구리 다시마 가공 과정",
    examples: [
      {
        condition: "기본 조리",
        values: [5, 3, 3, 5, 4],
        note: "뚜껑을 열자마자 해물탕 같은 향이 확 올라왔다. 국물을 마시고 나니 입안에 달큰한 맛이 오래 맴돌았다.",
      },
      {
        condition: "기본 조리",
        values: [3, 4, 3, 3, 5],
        note: "굵은 면을 물면 겉은 부드럽고 가운데는 탱탱하게 버텼다. 씹는 동안 매운 기운이 입천장까지 번졌다.",
      },
      {
        condition: "나만의 조리 · 콩나물 추가",
        values: [4, 2, 2, 4, 3],
        note: "콩나물을 같이 씹으니 아삭한 사이로 면이 미끄러졌다. 끝에 남은 국물에서는 옅은 바다 향이 났다.",
      },
    ],
  },
};
