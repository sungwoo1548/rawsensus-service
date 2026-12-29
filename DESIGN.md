# Rawsensus 모바일 웹 디자인

첫 화면에서 한 끼를 발견하고, 아래쪽 ＋로 바로 기록한다. 식당과 메뉴 두 칸만 채워도 저장할 수 있다. 세부 평가와 로그인은 필요한 때에 연다.

## 어디를 바꾸면 되나

| 바꾸려는 것 | 수정 위치 | 확인할 화면 |
| --- | --- | --- |
| 브랜드 색, 배경, 본문 색 | [tokens.css](apps/web/src/styles/tokens.css) | 헤더, 선택 상태, 저장 버튼, 지도 핀 |
| 글꼴과 크기 | [tokens.css](apps/web/src/styles/tokens.css), 글꼴 파일은 [main.jsx](apps/web/src/main.jsx) | 음식명, 평가 설명, 긴 한국어 메뉴 |
| 심볼과 손글씨 | [mark.svg](apps/web/public/mark.svg), [wordmark.svg](apps/web/public/wordmark.svg), [BrandMark·BrandLogo](apps/web/src/ui/BrandMark.jsx), [헤더](apps/web/src/app/Header.jsx) | 첫 화면, 빈 기록, 로그인 |
| 파비콘 | [favicon.svg](apps/web/public/favicon.svg), [favicon.ico](apps/web/public/favicon.ico), [apple-touch-icon.png](apps/web/public/apple-touch-icon.png), [연결 설정](apps/web/index.html) | 밝은 탭과 어두운 탭, iPhone 홈 화면 |
| 홈 화면 앱 | [웹 앱 매니페스트](apps/web/public/manifest.webmanifest), [192px](apps/web/public/icon-192.png), [512px](apps/web/public/icon-512.png), [마스크용 512px](apps/web/public/icon-maskable-512.png) | 앱 이름, 기기별 아이콘 모양, 피드로 시작하는 독립 창 |
| 좌우 여백과 하단 탭 | [navigation.css](apps/web/src/styles/navigation.css), [tokens.css](apps/web/src/styles/tokens.css) | 320px 휴대폰과 데스크톱 |
| 기본 버튼과 입력란 | [Button](apps/web/src/ui/Button.jsx), [controls.css](apps/web/src/styles/controls.css) | 기록 저장, 다음 단계, 비활성 상태 |
| 하단 시트 | [Sheet](apps/web/src/ui/Sheet.jsx), [sheet.css](apps/web/src/styles/sheet.css) | 키보드가 열린 작성창, 평가 연습, 로그인 |
| 시식 노트 | [작성 레이아웃](apps/web/src/styles/composer.css), [관찰 질문](apps/web/src/features/meals/TastingNote.jsx), [평가표](apps/web/src/features/meals/RatingFields.jsx), [미리보기](apps/web/src/features/meals/NotePreview.jsx) | 질문 전환, 지난 방문과 비교, 점수 보류, 공개 닉네임 |
| 감각 기록 | [선택 항목과 저장 규칙](apps/web/shared/sensory.js), [질문과 순서](apps/web/src/features/meals/tasting/SensoryPanel.jsx), [선택 버튼](apps/web/src/features/meals/tasting/choices.css), [감각 요약](apps/web/src/features/meals/tasting/TastingSummary.jsx) | 첫입 선택, 향과 질감의 순서, 미리보기, 내 식사, 피드 |
| 식당 자동 입력 | [지도 연결](apps/web/src/features/meals/MapImport.jsx), [붙여넣기](apps/web/src/features/meals/useMapPaste.js), [장소 카드](apps/web/src/features/meals/PlaceCard.jsx), [카드 스타일](apps/web/src/features/meals/place-card.css) | 링크와 공유 문구, 조회 취소, 썸네일 실패, 수동 수정과 연결 해제 |
| 게시 범위 | [공개 설정](apps/web/src/features/meals/Publication.jsx), [빈 피드](apps/web/src/features/feed/EmptyFeed.jsx), [게시물](apps/web/src/features/feed/FeedCard.jsx) | 비회원, 기본 비공개, 공개 닉네임, 게시 및 비공개 전환 대기 |
| 피드와 내 식사 | [feed.css](apps/web/src/styles/feed.css), [meal.css](apps/web/src/styles/meal.css), [journal.css](apps/web/src/styles/journal.css) | 음식 사진, 메모, 평가, 댓글 |
| 계정과 저장 상태 | [SyncStatus](apps/web/src/features/sync/SyncStatus.jsx), [sync.css](apps/web/src/features/sync/sync.css) | 계정 배지, 서버 저장 상태, 재시도와 충돌 선택 |
| 특정 기능의 세부 표현 | [입맛 찾기](apps/web/src/features/taste/), [평가 연습](apps/web/src/features/practice/styles/), [지도](apps/web/src/features/guide/) | 해당 화면과 다시 들어온 상태 |

## 공통 토큰

값의 기준은 [tokens.css](apps/web/src/styles/tokens.css)다. 새 규칙에서는 역할에 맞는 변수 이름으로 참조한다. 기존 `--a`와 `--bg`는 각각 `--accent`와 `--canvas`를 가리킨다.

- **색상**　`--accent`는 선택, 주요 행동, 로고에 쓴다. 위에 놓이는 글자는 `--on-accent`를 쓴다. 본문은 `--ink`, 보조 설명은 `--muted`, 페이지는 `--canvas`, 카드와 입력은 `--surface`, 구분선은 `--line`을 쓴다.
- **첫입 아이콘**　단맛·산미·짠맛·감칠맛·쓴맛의 색은 각각 `--taste-sweet`부터 `--taste-bitter`에 둔다. 고르면 강조색 바탕에 체크를 붙인다.
- **글꼴**　Rawsensus 로고는 손으로 그린 SVG 글자다. Plus와 시식 노트 번호에는 Fraunces, 음식명과 큰 제목에는 나눔명조, 입력과 설명에는 Noto Sans KR을 쓴다. `--text-title`부터 `--text-meta`까지 여섯 단계로 조절한다.
- **폭과 여백**　480px 이하에서는 화면 폭을 채우고 큰 화면에서는 430px 안에 둔다. 바깥 여백은 `--gutter`, 시트 안쪽은 `--inset`, 탭과 기기 하단 여유 공간은 `--bar`를 참조한다.
- **모서리**　사진과 카드에는 `--radius-card`와 `--radius-inner`, 입력과 버튼에는 `--radius-control`, 하단 시트에는 `--radius-sheet`를 쓴다.

### 입맛의 지문
확정한 [3번 로고](docs/brand-options/c/lockup.svg)는 그릇 위에 세 줄의 지문을 얹은 형태다. 글자까지 표시할 때는 `BrandLogo`, 로딩 화면·로그인·빈 식사 목록에는 `BrandMark`를 쓴다. [조합 규격](apps/web/src/styles/base.css)은 심볼 100, 간격 10, 글자 455의 비율을 유지한다. 모바일 헤더 너비는 151~184px이다.

기본 색은 짙은 초록 `#075349`다. 두 SVG는 마스크로 불러와 `--accent`를 함께 따른다. 선택 배경은 `--accent-soft`로 지정한다. 작은 탭에서는 선이 조금 굵은 전용 파비콘을 쓴다. SVG는 어두운 탭에서 `#A1E6C6`으로 바뀐다. ICO에는 16·32·48px, iOS용 PNG에는 180px 크기를 쓴다.

홈 화면 아이콘은 같은 심볼을 불투명한 배경에 배치한다. 마스크용은 기기별 모양에 잘리지 않도록 심볼 전체를 중앙 지름 80% 원 안에 둔다. 시작 배경과 테마 색은 매니페스트에서 `--canvas`와 맞춘다.

테마 색을 바꿔 보려면 개발자 도구에서 아래 값만 임시로 덮어쓴다. 로고와 기록 저장 버튼이 함께 바뀌는지 살핀다. 브라우저 탭 아이콘의 색은 전용 SVG와 ICO에, 브라우저 상단 색은 [index.html](apps/web/index.html)에 별도로 있다. 제품 포장과 Google 로고의 고유 색은 유지한다.

```css
:root {
  --accent: #185357;
  --radius-card: 20px;
}
```

## 컴포넌트 사용 기준

- **행동**　모든 웹 버튼은 `Button`으로 만든다. 기본값은 `type="button"`이다. 폼 제출은 `type="submit"`으로 명시하고, 한 단계의 주요 행동에 `variant="primary"`를 쓴다.
- **상태**　선택은 `aria-pressed`, 화면 위치는 `aria-current`, 아이콘 단독 버튼은 `aria-label`로 전달한다. 색과 함께 아이콘, 체크, 문구 등으로 선택 상태를 보여 준다.
- **같은 기능**　공개 게시물과 가이드 식당의 저장 목록은 구분한다. 피드·가이드·지도·취향의 저장은 [BookmarkButton](apps/web/src/ui/BookmarkButton.jsx)과 [toggleBookmark](apps/web/src/features/guide/bookmarks.js)를 함께 쓴다. 식사 점수는 [ScoreSummary](apps/web/src/features/meals/ScoreSummary.jsx), 제품은 [ProductPack](apps/web/src/ui/ProductPack.jsx)으로 표시한다.
- **입력**　모바일 키보드를 고려해 `Sheet` 안에서 본문만 스크롤한다. 저장 실패 시 입력을 유지한다. 사진·맛 평가를 건너뛸 수 있게 한다.
- **식당**　작성창 상단의 ‘지도 링크 붙여넣기’를 누르면 클립보드 읽기를 요청한다. 식당 칸에 직접 붙여넣거나 이름만 입력할 수도 있다. 링크를 연결하면 상단 버튼과 식당 칸 자리에 장소 카드가 나타난다. 주소 입력칸은 ‘수정’에서만 보인다. 연결을 해제해도 상호를 유지한다.
- **장소 카드**　지도 서비스 이름과 상호, 주소를 세 줄로 구분한다. 왼쪽에는 지도에서 제공하는 공유용 대표 사진을 표시한다. 사진이 없거나 로딩에 실패하면 지도 핀을 표시한다. 카드 전체를 누르면 지도가 열린다. 시식 노트 작성과 비공개 미리보기에서 같은 카드를 쓴다. 주소와 링크, 지도 사진은 공개 피드에 표시하지 않는다.
- **시식평**　‘이 집을 기억할 한마디’에는 식당의 특징 하나를 담는다. 예를 들어 ‘불향 끝에 배 한 조각’처럼 쓴다. 한마디는 인용부호와 명조체로 강조하고, 자유롭게 쓴 메모는 그 아래에 별도로 표시한다.
- **감각 기록**　첫입의 맛 → 향과 재료 → 질감과 무게 → 끝맛과 길이 순서로 한 번에 한 항목만 펼친다. 접으면 선택 결과를 표시한다. 첫입의 맛이 바뀌면 그 맛의 비유, 강도, 받쳐준 맛만 초기화한다. 향은 계열을 넘나들며 세 가지까지, 식감은 느낀 순서대로 두 가지까지 고른다. 모든 항목은 선택 사항이며 점수와 명성 계산에 쓰지 않는다.
- **지난 방문**　같은 식당의 지난 식사는 사용자가 펼쳐 볼 수 있고 새 기록에 자동으로 옮기지 않는다.
- **평가표**　재료·조리·조화·개성·일관성을 1~5점으로 따로 평가한다. 첫 방문에는 일관성 보류를 권한다. 같은 점수를 다시 누르면 보류로 돌아간다. 점수를 하나라도 입력하면 미리보기에서 나머지 항목은 ‘보류’로 표시한다.
- **미리보기**　내 식사 목록 순서로 붙인 번호와 날짜를 상단에 유지한다. 공개할 때 평가자 자리에는 공개 닉네임 또는 ‘익명’만 표시한다. 저장과 게시에는 하단의 별도 버튼을 사용한다.
- **동기화**　로컬 저장과 서버 반영을 구분한다. 로그인한 사람에게만 계정과 화면 하단에 상태를 표시한다. 실패하면 입력을 유지하고 다시 시도할 방법을 제시한다. 같은 기록이 두 기기에서 바뀌면 두 내용을 요약해 선택하도록 한다.
- **콘텐츠**　피드는 공개된 게시물만 표시한다. 기록이 없으면 게시 방법을 안내한다. 가이드와 평가 연습의 예시는 피드에 넣지 않는다. 사용자가 자신의 표현을 먼저 쓴 뒤 다른 평가 예시를 보여 준다.

## 바꾼 뒤 확인할 것

1. [피드](http://127.0.0.1:5187/), [입맛 찾기](http://127.0.0.1:5187/#taste), [평가 연습](http://127.0.0.1:5187/#practice), [지도](http://127.0.0.1:5187/#map)에서 320px, 390px, 데스크톱 폭을 확인한다.
2. 빈 기록, 저장 후 재진입, 로그인 취소, 긴 메모, 키보드와 하단 여백을 살핀다.
3. `npm run check`와 `npm test`를 실행한다. [테마 검증](apps/web/tests/design.spec.js)은 색상을 바꾸어 로고와 저장 버튼의 실제 계산값을 확인한다. 계정 흐름은 `npm run test:auth`로 확인한다.
