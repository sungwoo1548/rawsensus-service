# Rawsensus 모바일 웹 디자인

첫 화면에서 한 끼를 발견하고, 아래쪽 ＋로 바로 기록한다. 식당과 메뉴 두 칸만 채워도 저장할 수 있다. 세부 평가와 로그인은 필요한 때에 연다.

## 어디를 바꾸면 되나

| 바꾸려는 것 | 수정 위치 | 확인할 화면 |
| --- | --- | --- |
| 브랜드 색, 배경, 본문 색 | [tokens.css](apps/web/src/styles/tokens.css) | 헤더, 선택 상태, 저장 버튼, 지도 핀 |
| 글꼴과 크기 | [tokens.css](apps/web/src/styles/tokens.css), 글꼴 파일은 [main.jsx](apps/web/src/main.jsx) | 음식명, 평가 설명, 긴 한국어 메뉴 |
| 로고 | [mark.svg](apps/web/public/mark.svg), [BrandMark](apps/web/src/ui/BrandMark.jsx), [헤더](apps/web/src/app/Header.jsx) | 첫 화면, 빈 기록, 계정, 브라우저 아이콘 |
| 좌우 여백과 하단 탭 | [navigation.css](apps/web/src/styles/navigation.css), [tokens.css](apps/web/src/styles/tokens.css) | 320px 휴대폰과 데스크톱 |
| 기본 버튼과 입력란 | [Button](apps/web/src/ui/Button.jsx), [controls.css](apps/web/src/styles/controls.css) | 기록 저장, 다음 단계, 비활성 상태 |
| 하단 시트 | [Sheet](apps/web/src/ui/Sheet.jsx), [sheet.css](apps/web/src/styles/sheet.css) | 키보드가 열린 작성창, 평가 연습, 로그인 |
| 피드와 내 식사 | [feed.css](apps/web/src/styles/feed.css), [meal.css](apps/web/src/styles/meal.css), [journal.css](apps/web/src/styles/journal.css) | 음식 사진, 메모, 평가, 댓글 |
| 특정 기능의 세부 표현 | [입맛 찾기](apps/web/src/features/taste/), [평가 연습](apps/web/src/features/practice/styles/), [지도](apps/web/src/features/guide/) | 해당 화면과 다시 들어온 상태 |

## 공통 토큰

값의 기준은 [tokens.css](apps/web/src/styles/tokens.css)다. 새 규칙에서는 역할에 맞는 변수 이름으로 참조한다. 기존 `--a`와 `--bg`는 각각 `--accent`와 `--canvas`를 가리킨다.

- **색상**　`--accent`는 선택, 주요 행동, 로고에 쓴다. 위에 놓이는 글자는 `--on-accent`를 쓴다. 본문은 `--ink`, 보조 설명은 `--muted`, 페이지는 `--canvas`, 카드와 입력은 `--surface`, 구분선은 `--line`을 쓴다.
- **글꼴**　브랜드는 Fraunces, 음식명과 큰 제목은 나눔명조, 입력과 설명은 Noto Sans KR이다. `--text-title`부터 `--text-meta`까지 여섯 단계로 조절한다.
- **폭과 여백**　480px 이하에서는 화면 폭을 채우고 큰 화면에서는 430px 안에 둔다. 바깥 여백은 `--gutter`, 시트 안쪽은 `--inset`, 탭과 기기 하단 여유 공간은 `--bar`를 참조한다.
- **모서리**　사진과 카드에는 `--radius-card`와 `--radius-inner`, 입력과 버튼에는 `--radius-control`, 하단 시트에는 `--radius-sheet`를 쓴다.

테마 색을 바꿔 보려면 개발자 도구에서 아래 값만 임시로 덮어쓴다. 로고와 기록 저장 버튼이 함께 바뀌는지 살핀다. 브라우저 탭 아이콘의 고유 색은 SVG에, 브라우저 상단 색은 [index.html](apps/web/index.html)에 별도로 있다. 제품 포장과 Google 로고의 고유 색은 유지한다.

```css
:root {
  --accent: #185357;
  --radius-card: 20px;
}
```

## 컴포넌트 사용 기준

- **행동**　모든 웹 버튼은 `Button`으로 만든다. 기본값은 `type="button"`이다. 폼 제출은 `type="submit"`으로 명시하고, 한 단계의 주요 행동에 `variant="primary"`를 쓴다.
- **상태**　선택은 `aria-pressed`, 화면 위치는 `aria-current`, 아이콘 단독 버튼은 `aria-label`로 전달한다. 색과 함께 아이콘, 체크, 문구 등으로 선택 상태를 보여 준다.
- **같은 기능**　피드·가이드·지도·취향의 저장은 [BookmarkButton](apps/web/src/ui/BookmarkButton.jsx)과 [toggleBookmark](apps/web/src/features/guide/bookmarks.js)를 함께 쓴다. 식사 점수는 [ScoreSummary](apps/web/src/features/meals/ScoreSummary.jsx), 제품은 [ProductPack](apps/web/src/ui/ProductPack.jsx)으로 표시한다.
- **입력**　모바일 키보드를 고려해 `Sheet` 안에서 본문만 스크롤한다. 저장 실패 시 입력을 유지한다. 사진·맛 평가를 건너뛸 수 있게 한다.
- **콘텐츠**　내 기록, 가상 예시, 개인 취향을 구분해 표시한다. 사용자가 자신의 표현을 먼저 쓴 뒤 다른 평가 예시를 보여 준다.

## 바꾼 뒤 확인할 것

1. [피드](http://127.0.0.1:5187/), [입맛 찾기](http://127.0.0.1:5187/#taste), [평가 연습](http://127.0.0.1:5187/#practice), [지도](http://127.0.0.1:5187/#map)에서 320px, 390px, 데스크톱 폭을 확인한다.
2. 빈 기록, 저장 후 재진입, 로그인 취소, 긴 메모, 키보드와 하단 여백을 살핀다.
3. `npm run check`와 `npm test`를 실행한다. [테마 검증](apps/web/tests/design.spec.js)은 색상을 바꾸어 로고와 저장 버튼의 실제 계산값을 확인한다. 계정 흐름은 `npm run test:auth`로 확인한다.
