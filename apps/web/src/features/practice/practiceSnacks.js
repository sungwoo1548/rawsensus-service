// Fictional notes. Strengths follow aroma, sweetness, saltiness, crispness and finish.
export const snackNotes = {
  pocachip: {
    name: "포카칩 오리지널",
    factTitle: "감자마다 써는 두께가 달라요",
    fact: "오리온은 감자 속 전분 등 고형분의 양에 따라 써는 두께를 0.01mm씩 조절해요. 얇은 한 장을 깨물 때와 두 장을 겹쳐 먹을 때, 바삭한 소리가 어떻게 달라지나요?",
    source: "https://www.orionworld.com/board/view/87?boardno=1364",
    sourceLabel: "오리온 생감자칩 제조 이야기",
    examples: [
      {
        condition: "그대로",
        values: [3, 1, 4, 5, 3],
        note: "혀에 닿자마자 짭짤했다. 얇은 조각이 파삭 부서지고 나서야 감자 향이 났다.",
      },
      {
        condition: "곁들여서 · 플레인 요거트",
        values: [2, 2, 2, 3, 2],
        note: "요거트에 찍은 쪽은 금세 부드러워졌다. 마지막에 깨문 가장자리에서만 소금 맛이 또렷했다.",
      },
      {
        condition: "그대로",
        values: [4, 2, 3, 4, 4],
        note: "갈색으로 익은 끝에서 구운 감자 냄새가 났다. 씹을수록 은근히 달고 고소한 맛이 오래갔다.",
      },
    ],
  },
  honeybutter: {
    name: "허니버터칩 오리지널",
    factTitle: "어떤 꿀을 썼을까요?",
    fact: "감자칩에 입힌 양념에는 국산 아카시아벌꿀로 만든 꿀 분말과 프랑스산 고메버터가 들어가요. 입에 넣기 전의 향과 씹은 뒤의 단맛 중 어느 쪽이 더 오래 남나요?",
    source: "https://www.ht.co.kr/product/list/detail?productId=63",
    sourceLabel: "해태제과 원재료 표시",
    examples: [
      {
        condition: "그대로",
        values: [5, 4, 2, 4, 5],
        note: "봉지를 열자마자 버터 향이 확 났다. 단맛이 가신 뒤에도 입천장에 고소한 향이 남았다.",
      },
      {
        condition: "그대로",
        values: [3, 3, 4, 5, 3],
        note: "첫 장은 달았는데 두세 장을 이어 먹으니 짠맛이 앞섰다. 얇게 부서지는 소리가 유난히 컸다.",
      },
      {
        condition: "곁들여서 · 아메리카노",
        values: [3, 5, 2, 4, 2],
        note: "커피를 한 모금 마시고 나니 첫입이 꿀처럼 달았다. 다시 커피를 마시자 달큰한 향은 금방 사라졌다.",
      },
    ],
  },
  saewookkang: {
    name: "새우깡 오리지널",
    factTitle: "소금으로 과자를 부풀린다고요?",
    fact: "농심은 뜨겁게 달군 소금의 열로 새우깡을 부풀리는 방식을 ‘파칭’이라고 소개해요. 한 조각을 반으로 쪼개 속을 들여다보고, 부러질 때와 씹을 때의 소리를 비교해 보세요.",
    source: "https://news.bizwatch.co.kr/article/consumer/2020/12/28/0007",
    sourceLabel: "비즈워치 · 농심 인터뷰",
    examples: [
      {
        condition: "그대로",
        values: [4, 1, 4, 5, 4],
        note: "앞니로 깨물 때는 딱 부러지고 어금니로 씹으니 잘게 부서졌다. 짠맛 뒤에 구운 새우 향이 길게 남았다.",
      },
      {
        condition: "곁들여서 · 마요네즈",
        values: [2, 2, 3, 4, 3],
        note: "끝에 마요네즈를 살짝 찍었다. 부드러운 소스 사이로 바삭한 조각이 씹혔고 새우 향은 끝에 살짝 났다.",
      },
      {
        condition: "기억으로",
        values: [5, 2, 3, 3, 5],
        note: "그릇에 한가득 담았을 때 퍼지던 새우 냄새가 선명하다. 다 먹고 난 뒤에도 고소한 맛이 한참 맴돌았다.",
      },
    ],
  },
  chocochip: {
    name: "꼬북칩 초코츄러스맛",
    factTitle: "네 겹 사이에도 초콜릿이 있어요",
    fact: "네 겹의 칩에 한 겹씩 초콜릿을 입히고 설탕을 뿌려요. 처음 깨물 때 겹겹이 부서지는 느낌과 뒤에 설탕 알갱이가 씹히는 느낌을 구분해 보세요.",
    source:
      "https://www.orionworld.com/board/view/87?boardno=1064&cate=&keyname=&keyword=&page=22",
    sourceLabel: "오리온 초코츄러스맛 제조 이야기",
    examples: [
      {
        condition: "그대로",
        values: [4, 5, 1, 5, 4],
        note: "한 번 깨물었는데 바스락 소리가 여러 번 났다. 과자가 다 부서지고 나니 진한 초콜릿 맛이 입안을 채웠다.",
      },
      {
        condition: "곁들여서 · 우유",
        values: [3, 3, 1, 2, 2],
        note: "우유에 잠깐 담갔더니 겉은 금세 녹았고 안쪽만 사각거렸다. 단맛도 훨씬 부드러워졌다.",
      },
      {
        condition: "그대로",
        values: [5, 4, 2, 4, 5],
        note: "달콤한 냄새 사이로 계피 같은 향이 먼저 느껴졌다. 삼킨 뒤에는 혀에 남은 초콜릿이 천천히 녹았다.",
      },
    ],
  },
};
