// Intensity in order: aroma, sweetness, sourness, carbonation, finish.
// All example notes are fictional. Sources refer only to the product facts.
export const drinkNotes = {
  coke: {
    name: "코카콜라 오리지널",
    factTitle: "콜라는 언제 톡 쏘는 맛을 얻을까요?",
    fact: "코카콜라는 시럽과 물을 섞은 뒤 이산화탄소를 넣어 탄산을 만들어요. 잔에 막 따랐을 때와 기포가 잦아든 뒤, 혀에 닿는 자극과 단맛이 각각 어떻게 달라지는지 느껴보세요.",
    source: "https://www.ccbk.co.kr/story/manufacture.jsp",
    sourceLabel: "코카콜라음료 제조 과정",
    examples: [
      {
        condition: "차갑게",
        values: [3, 4, 2, 5, 3],
        note: "한 모금 머금자 촘촘한 기포가 혀끝을 찔렀다. 톡 쏘는 느낌이 가시자 단맛이 또렷해졌다.",
      },
      {
        condition: "실온",
        values: [5, 5, 2, 2, 5],
        note: "잔에 코를 대니 흑설탕을 녹일 때처럼 진한 향이 났다. 삼킨 뒤에도 입천장에 단맛이 길게 남았다.",
      },
      {
        condition: "얼음과 함께",
        values: [2, 3, 3, 4, 2],
        note: "처음엔 새콤한 맛에 목이 따끔했다. 얼음이 조금 녹은 뒤에는 끝맛이 짧고 가벼웠다.",
      },
    ],
  },
  "pepsi-lime": {
    name: "펩시 제로슈거 라임",
    factTitle: "한 모금에 두 가지 향이 담겨 있어요.",
    fact: "펩시 제로슈거 라임에는 콜라향과 라임향이 함께 들어가요. 캔을 열자마자 먼저 맡은 향과 삼킨 뒤 코로 올라오는 향을 비교해 보세요.",
    source:
      "https://mall.lottechilsung.co.kr/product-detail?productNo=124101833",
    sourceLabel: "칠성몰 원재료 표시 · 355ml 캔",
    examples: [
      {
        condition: "차갑게",
        values: [5, 3, 4, 4, 3],
        note: "캔을 열자 라임 껍질을 비빈 듯한 향이 확 났다. 한 모금 넘기고 나서야 달큰한 콜라 향이 났다.",
      },
      {
        condition: "실온",
        values: [3, 5, 2, 3, 5],
        note: "라임 향이 잠깐 스쳤고 혀 양옆에 단맛이 오래 남았다. 향에서 기대한 것보다 덜 셨다.",
      },
      {
        condition: "얼음과 함께",
        values: [4, 2, 3, 5, 2],
        note: "첫 모금은 탄산이 유난히 세서 입안이 얼얼했다. 끝에 살짝 올라오는 풋풋한 향이 산뜻했다.",
      },
    ],
  },
  chilsung: {
    name: "칠성사이다 오리지널",
    factTitle: "맑은 사이다에서 어떤 과일 향을 찾았나요?",
    fact: "칠성사이다에는 레몬라임향을 내는 천연향료와 구연산이 들어가요. 잔에서 맡은 상큼한 향과 혀에서 느낀 신맛이 비슷한 세기였는지 떠올려 보세요.",
    source:
      "https://company.lottechilsung.co.kr/kor/qrProduct/spec/list.do?prdt=ChilsungCider_Pet",
    sourceLabel: "롯데칠성음료 원재료 표시 · 페트병",
    examples: [
      {
        condition: "차갑게",
        values: [4, 3, 2, 5, 2],
        note: "레몬처럼 상큼한 향이 났는데 신맛은 약했다. 혀에서 기포가 톡톡 터지고 끝맛은 금방 사라졌다.",
      },
      {
        condition: "실온",
        values: [2, 5, 2, 3, 4],
        note: "향은 은은했고 입에 머금었을 때 단맛이 진했다. 탄산이 잦아든 뒤에도 혀에 설탕물 같은 맛이 남았다.",
      },
      {
        condition: "기억으로",
        values: [3, 3, 4, 4, 3],
        note: "처음엔 새콤해서 입안에 침이 고였다. 삼키고 나면 달달한 레몬 사탕 향이 올라오곤 했다.",
      },
    ],
  },
  "fanta-orange": {
    name: "환타 오렌지",
    factTitle: "한국에 처음 온 환타는 무슨 향이었을까요?",
    fact: "1968년 국내에 처음 나온 환타는 오렌지향이었어요. 눈을 감고 잔에 코를 대보세요. 생오렌지 껍질과 오렌지 사탕 중 어느 쪽 향에 더 가까운가요?",
    source:
      "https://www.coca-cola.com/kr/ko/offerings/brand-story/fanta-history",
    sourceLabel: "한국 코카콜라 환타 이야기",
    examples: [
      {
        condition: "차갑게",
        values: [5, 4, 3, 4, 4],
        note: "잔을 가까이 대자 오렌지 사탕 향이 났다. 새콤한 첫맛 뒤로 단맛이 천천히 퍼졌다.",
      },
      {
        condition: "얼음과 함께",
        values: [3, 2, 4, 3, 2],
        note: "얼음이 녹으면서 단맛이 옅어졌다. 마지막 모금에는 혀 양옆에 새콤함만 잠깐 남았다.",
      },
      {
        condition: "실온",
        values: [4, 5, 2, 2, 5],
        note: "잘 익은 귤처럼 달큰한 향이 났다. 톡 쏘는 느낌은 약했고 삼킨 뒤에도 진한 단맛이 오래갔다.",
      },
    ],
  },
};
