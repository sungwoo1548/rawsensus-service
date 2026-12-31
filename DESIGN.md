# Rawsensus 모바일 웹 디자인

## 메인 미식 가이드

기본 주소와 /guide 모두 새 가이드를 연다. 홈과 프로필의 [계정 메뉴](apps/web/src/features/gourmet/account/GuideAccount.jsx)에서 Google 로그인과 동기화 상태, 비회원 기록 이전을 제공한다. 서버 저장은 시식 기록, 사진, 간단 평가와 가심비에 적용한다. 오류와 충돌은 계정 메뉴에서 확인하고 다시 시도한다. 기존 공용 피드는 /classic에서 유지한다.

[로컬 첫 화면](http://127.0.0.1:5187/)에서는 세로로 매장을 탐색하고 사진을 옆으로 넘겨 같은 매장의 다른 메뉴를 본다. 지문 심볼, 손글씨, 색상과 서체는 아래 공통 토큰을 따른다. 가로 559px 이하는 전체 폭을 쓴다. 큰 화면에서는 앱을 가운데 두고 헤더와 하단 탭 사이의 내용만 스크롤한다. 로고 메뉴의 ‘로컬 체험 안내’를 누르면 이 브라우저의 저장 범위와 예시 데이터를 확인할 수 있다.

- [공통 크기](apps/web/src/styles/tokens.css)의 `--guide-width`와 `--guide-height`는 큰 화면의 최대 크기인 440 × 910px을 정한다. `--guide-header`와 `--guide-tabs`는 기기 안전 영역을 더하기 전의 높이로 각각 54px이다.
- [헤더](apps/web/src/app/guide-header.css)는 홈 왼쪽에 시식 기록을 여는 ＋ 버튼, 가운데에 [피드 선택 메뉴](apps/web/src/app/FeedPicker.jsx), 오른쪽에 좋아요한 메뉴를 둔다. 로고에서 전체 피드와 팔로잉 피드를 전환할 수 있다. 검색 탭에서는 로고 대신 검색창을 보여 주고, 입력한 검색어를 유지하며 메뉴 비교와 매장 목록을 전환한다.
- [지도 하단 시트](apps/web/src/features/gourmet/discovery/MapDrawer.jsx)는 손잡이를 누르거나 위아래로 밀어 펼치고 접는다. 같은 위치의 다른 메뉴를 고르면 설명을 처음부터 보여 준다.
- 시식 기록과 방문 평가는 독립된 화면이다. [입력 초안](apps/web/src/features/gourmet/useDraft.js)은 탭을 새로고침하기 전까지 메뉴별로 유지한다. 사진과 입력을 마친 뒤 저장하면 초안을 비운다.

| 수정 대상 | 위치 | 지켜야 할 동작 |
| --- | --- | --- |
| 첫 화면과 하단 탭 | [GuideApp](apps/web/src/app/GuideApp.jsx), [GuideHeader](apps/web/src/app/GuideHeader.jsx), [GuideTabs](apps/web/src/app/GuideTabs.jsx), [스타일](apps/web/src/app/guide-shell.css) | 홈, 한입, 지도, 검색, 프로필 순서다. 아이콘에 접근성 이름과 툴팁을 붙이고 선택한 탭은 색과 두께로 구분한다. 내 기록은 프로필과 홈의 원형 바로가기에서 연다. |
| 한입 | [한입](apps/web/src/features/gourmet/stream/Bites.jsx), [공통 사진과 반응](apps/web/src/features/gourmet/stream/PostMedia.jsx) | 사진이 있는 메뉴를 화면당 하나씩 세로로 넘긴다. 좋아요, 메뉴 저장, 매장 댓글은 홈과 공유한다. |
| 사진 검색 | [사진 목록](apps/web/src/features/gourmet/discovery/Explore.jsx), [지도 이동](apps/web/src/app/guideMap.js) | 사진으로 시작하고 검색어를 입력하면 메뉴별 비교를 연다. 사진, 메뉴 비교, 매장 사이에서 검색 조건을 유지한다. 하단의 지도는 현재 보던 메뉴를 선택한다. |
| 사진 피드와 스토리 | [피드](apps/web/src/features/gourmet/stream/), [프로필](apps/web/src/features/gourmet/social/ProfileGrid.jsx) | 매장마다 한 게시물을 둔다. 메뉴를 바꾸면 사진과 시식평, 좋아요와 저장 상태가 함께 바뀐다. 댓글은 매장이 공유한다. 사진 더블탭은 좋아요만 켜고 해제는 하트로 한다. 스토리는 사진이 있는 메뉴의 전체 화면 미리보기다. 프로필은 시식, 저장, 좋아요를 3열로 모아 보여 준다. 상단 방문 매장, 메뉴, 팔로우 숫자를 누르면 각각 하단 시트가 열린다. 방문 매장은 매장별로 메뉴를 펼치고, 메뉴는 시식 탭과 같은 기록을 보여 준다. |
| 메뉴와 지도 | [탐색](apps/web/src/features/gourmet/discovery/), [이동 상태](apps/web/src/app/useGuideRoute.js) | 같은 검색 결과와 선택 메뉴를 유지한다. 같은 좌표는 핀 하나로 묶고 좌표가 없으면 위치 미등록으로 표시한다. |
| 입맛과 추천 | [비교 규칙](apps/web/src/features/gourmet/discovery/taste.js), [제품 선택](apps/web/src/features/gourmet/GuideSheets.jsx) | 프로필 오른쪽 위 메뉴의 ‘내 입맛 기준’과 검색·한입의 조절 아이콘은 같은 설정을 연다. 신라면의 맵기와 포카칩 오리지널의 짠맛을 따로 비교한다. 프로필 본문은 기록과 팔로우에 집중한다. |
| 평가와 작성자 프로필 | [시식 기록](apps/web/src/features/gourmet/publish/), [방문과 반응](apps/web/src/features/gourmet/social/) | 식당과 메뉴만 필수다. 후원·미션, 나만 보기, 비교 미응답은 맛 집계에서 제외한다. 재주문 의사와 작성자에 대한 세 가지 반응은 별도로 기록한다. |
| 가심비 | [가격 입력](apps/web/src/features/gourmet/history/MealValue.jsx), [계산](apps/web/src/features/gourmet/history/value.js) | 메뉴 한 개에 낸 가격과 다시 사 먹을 가격을 원 단위로 입력한다. 다시 사 먹을 가격 ÷ 낸 가격 × 100을 반올림해 표시하며 두 가격의 차액도 보여 준다. 무료 또는 미입력은 계산에서 제외한다. 이전 별점을 가심비로 환산하지 않는다. |
| 재방문 | [재방문 입력](apps/web/src/features/gourmet/publish/Revisit.jsx), [방문별 변화](apps/web/src/features/gourmet/history/) | 같은 메뉴는 방문별로 가심비와 직접 응답한 맛 일관성을 비교한다. 요약에는 가격을 입력한 최근 최대 세 번의 가심비를 방문 순으로 표시한다. 다른 메뉴는 매장만 이어 받고 새 평가를 시작한다. 날짜는 입력 시에만 정확히 표시한다. 공개 비교에서는 나만 보기와 후원 기록을 제외한다. |
| 매장별 방문 기록 | [방문 목록](apps/web/src/features/gourmet/history/VenueHistory.jsx), [방문 순서와 공개 범위](apps/web/src/features/gourmet/history/venueVisits.js) | 내 기록과 프로필의 방문 매장에서 같은 매장의 시식 노트와 간단 평가를 방문일 순으로 합쳐 본다. 최신 5회부터 회차, 상대 시점, 메뉴, 낸 가격과 가심비를 보여 주고 이전 방문은 펼쳐 본다. 같은 날 따로 기록한 방문은 각각 센다. 피드와 매장 상세에서는 같은 작성자의 공개·비후원 기록만 보여 준다. |
| 매장과 댓글 | [매장 식별](apps/web/src/features/gourmet/venue.js), [메뉴 선택](apps/web/src/features/gourmet/discovery/StoreMenus.jsx), [댓글](apps/web/src/features/gourmet/discovery/VenueComments.jsx) | 매장에 댓글을 달고 메뉴 태그로 구분한다. 작성 당시 로컬에 해당 매장 기록이 있으면 방문으로 표시한다. 위치가 없는 동명 매장은 명시적으로 연결한 기록만 합친다. |
| 인정메뉴 | [평가 규칙](apps/web/src/features/gourmet/history/insights.js) | 같은 작성자의 최근 두 회차가 모두 공개이고 후원·미션 없이 다시 사 먹을 가격이 낸 가격 이상이며 최근 맛 일관성이 ‘거의 같음’인 경우에만 표시한다. |
| 로컬 방문 체험 | [강남역 방문 기록](apps/web/src/features/gourmet/LocalVisits.jsx) | 프로필 메뉴의 ‘로컬 데이터 관리’에서 강남역 세 곳의 대표 메뉴를 한 번씩 방문한 시식 노트로 추가할 수 있다. 이미 같은 매장의 해당 메뉴를 기록했으면 건너뛴다. 사진과 위치를 포함하며 이 브라우저에서만 공개 미리보기로 보인다. |
| 저장과 초기화 | [기기 저장](apps/web/src/features/gourmet/useGuideData.js), [체험 메뉴](apps/web/src/features/gourmet/examples.js) | 비공개가 기본이다. 공개 미리보기와 예시 기록은 계정에 전송하지 않는다. 기존 식사와 연습 이력은 초기화 대상에서 제외한다. |

## 기존 계정 화면

[기존 화면](http://127.0.0.1:5187/classic)의 첫 화면은 공용 피드다. 어느 탭에서든 상단 ‘글쓰기’로 식사를 기록한다. 식당과 메뉴 두 칸만 채워도 저장할 수 있다. 세부 평가와 로그인은 필요한 때에 연다.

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
| 게시 범위 | [선택과 닉네임](apps/web/src/features/meals/Audience.jsx), [게시 상태](apps/web/src/features/meals/Publication.jsx), [게시물](apps/web/src/features/feed/FeedCard.jsx) | 비회원, 기본 비공개, 공개 닉네임, 게시 및 비공개 전환 대기 |
| 첫 식사 | [첫 화면](apps/web/src/features/feed/FirstMeal.jsx), [카드](apps/web/src/features/feed/first-meal.css), [빈 피드](apps/web/src/features/feed/EmptyFeed.jsx) | 첫 기록, 작성 재개, 평가 연습, 입맛 찾기 |
| 메뉴별 질문 | [메뉴 유형](apps/web/src/features/meals/dishPrompts.js), [로컬 메뉴 미리보기](apps/web/src/features/menuPreview/MenuSampler.jsx) | 돈카츠, 국물 면 요리, 만두, 일반 메뉴로 수정 |
| 저장한 식당 | [식당 묶음](apps/web/src/features/guide/guidePlaces.js), [목록](apps/web/src/features/guide/SavedPlaces.jsx), [식당 카드](apps/web/src/features/guide/MyPlace.jsx), [펼친 기록](apps/web/src/features/guide/PlaceNotes.jsx) | 식사와 피드 북마크, 같은 식당 재방문, 저장 해제, 비공개 전환 |
| 내 식당 지도 | [지도](apps/web/src/features/guide/PlaceMap.jsx), [핀 지정](apps/web/src/features/guide/PinEditor.jsx), [핀 스타일](apps/web/src/features/guide/map.css) | 핀 선택과 식당 카드, 위치 미확인, 위치 수정과 해제 |
| 피드와 내 식사 | [feed.css](apps/web/src/styles/feed.css), [meal.css](apps/web/src/styles/meal.css), [journal.css](apps/web/src/styles/journal.css) | 음식 사진, 메모, 평가, 댓글 |
| 피드 시안 | [피드 전환](apps/web/src/features/feed/views/Layouts.jsx), [한입](apps/web/src/features/feed/FeedCard.jsx), [동네·사진첩·입맛·문답](apps/web/src/features/feed/views/) | 로고와 색상을 유지하면서 첫 화면의 구성과 메뉴를 고르는 방식을 비교 |
| 앱 전체 시안 | [비교 화면](apps/web/src/editions/board/Board.jsx), [앱 구성](apps/web/src/editions/Studio.jsx), [공통 연습 데이터](apps/web/src/editions/useTrial.js) | 앱별 탐색, 글쓰기, 내 식사, 취향 흐름을 같은 조건에서 비교 |
| 동네 산책 변형 | [공통 탐색](apps/web/src/editions/walk/Walk.jsx), [지도 핀](apps/web/src/editions/walk/WalkMap.jsx), [기록 양식](apps/web/src/editions/walk/Entry.jsx), [비교 항목](apps/web/src/editions/catalog.js) | 로고와 색상은 유지한다. 사진, 방문 순서, 직선거리, 맛, 방문 횟수에 따라 핀과 네 화면의 구성을 바꾼다. |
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
확정한 [3번 로고](docs/brand-options/c/lockup.svg)는 그릇 위에 세 줄의 지문을 얹은 형태다. 글자까지 표시할 때는 `BrandLogo`, 로딩 화면·로그인·빈 식사 목록에는 `BrandMark`를 쓴다. [조합 규격](apps/web/src/styles/base.css)은 심볼 100, 간격 10, 글자 455의 비율을 유지한다. 헤더 로고 너비는 151~184px이며 360px 이하에서는 ‘글쓰기’와 계정 버튼이 한 줄에 들어가도록 더 줄인다.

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
- **탐색**　하단 탭은 피드, 지도, 가이드, 취향, 내 식사 순이다. 가이드는 준비 중임을 알리고 ‘내 식사 보기’로 연결한다. 상단 ‘글쓰기’는 펜 아이콘과 문구를 함께 표시한다.
- **같은 기능**　피드의 저장 탭은 공개 게시물만 보여 준다. 피드·내 식사·지도·취향의 북마크는 [BookmarkButton](apps/web/src/ui/BookmarkButton.jsx)과 [toggleBookmark](apps/web/src/features/guide/bookmarks.js)를 함께 쓴다. 식사 점수는 [ScoreSummary](apps/web/src/features/meals/ScoreSummary.jsx), 제품은 [ProductPack](apps/web/src/ui/ProductPack.jsx)으로 표시한다.
- **입력**　모바일 키보드를 고려해 `Sheet` 안에서 본문만 스크롤한다. 저장 실패 시 입력을 유지한다. 사진·맛 평가를 건너뛸 수 있게 한다.
- **식당**　작성창 상단의 ‘지도 링크 붙여넣기’를 누르면 클립보드 읽기를 요청한다. 식당 칸에 직접 붙여넣거나 이름만 입력할 수도 있다. 링크를 연결하면 상단 버튼과 식당 칸 자리에 장소 카드가 나타난다. 주소 입력칸은 ‘수정’에서만 보인다. 연결을 해제해도 상호를 유지한다.
- **장소 카드**　지도 서비스 이름과 상호, 주소를 세 줄로 구분한다. 왼쪽에는 지도에서 제공하는 공유용 대표 사진을 표시한다. 사진이 없거나 로딩에 실패하면 지도 핀을 표시한다. 카드 전체를 누르면 지도가 열린다. 시식 노트 작성과 비공개 미리보기에서 같은 카드를 쓴다. 주소, 링크, 좌표와 지도 사진은 공개 피드에 표시하지 않는다.
- **시식평**　‘이 집을 기억할 한마디’에는 식당의 특징 하나를 담는다. 예를 들어 ‘불향 끝에 배 한 조각’처럼 쓴다. 한마디는 인용부호와 명조체로 강조하고, 자유롭게 쓴 메모는 그 아래에 별도로 표시한다.
- **감각 기록**　첫입의 맛 → 향과 재료 → 질감과 무게 → 끝맛과 길이 순서로 한 항목씩 펼친다. ‘다음’으로 이동하거나 제목으로 원하는 항목을 연다. 접으면 선택 결과가 보인다. 첫맛을 바꿨다 돌아오면 비유, 강도, 받쳐준 맛을 초안에서 복원한다. 미리보기와 저장에는 현재 선택만 쓴다.
- **향과 식감**　향 계열은 배경이 있는 탭으로, 실제 선택지는 체크 표시가 있는 버튼으로 구분한다. 향은 세 가지까지, 식감은 느낀 순서대로 두 가지까지 고른다. 추천 재료는 직접 쓴 재료에 추가할 수 있다. 감각 기록은 선택 사항이며 점수와 명성 계산에 쓰지 않는다.
- **메뉴별 관찰**　메뉴에 따라 예시와 질문을 바꾼다. 돈카츠는 튀김옷과 속, 쌀국수는 국물과 면, 만두는 피와 소의 차이를 묻는다. 매운 기운은 ‘질감과 무게’에서 다룬다. 사용자가 고르기 전에는 맛이나 점수를 채우지 않는다.
- **지난 방문**　식당을 입력하면 최근 메뉴를 최대 세 개까지 제안한다. 누르면 메뉴 이름만 채운다. 같은 메뉴 기록이 있으면 그중 가장 최근 기록을, 없으면 해당 식당의 직전 방문을 펼쳐 비교한다. 메모와 평점은 가져오지 않는다.
- **평가표**　재료·조리·조화·개성·일관성을 1~5점으로 따로 평가한다. 첫 방문에는 일관성 보류를 권한다. 같은 점수를 다시 누르면 보류로 돌아간다. 점수를 하나라도 입력하면 미리보기에서 나머지 항목은 ‘보류’로 표시한다.
- **미리보기**　내 식사 목록 순서로 붙인 번호와 날짜를 상단에 유지한다. 공개할 때 평가자 자리에는 공개 닉네임 또는 ‘익명’만 표시한다. 저장과 게시에는 하단의 별도 버튼을 사용한다.
- **동기화**　로컬 저장과 서버 반영을 구분한다. 로그인한 사람에게만 계정과 화면 하단에 상태를 표시한다. 실패하면 입력을 유지하고 다시 시도할 방법을 제시한다. 같은 기록이 두 기기에서 바뀌면 두 내용을 요약해 선택하도록 한다.
- **공개**　로그인하면 저장 버튼 위에서 공개 범위를 선택한다. 새 기록은 ‘나만 보기’로 시작한다. ‘피드 공개’를 선택하면 닉네임과 공개 항목을 바로 보여 준다. 공개 범위를 바꾼 뒤 하단 버튼으로 확정한다.
- **첫 화면**　전체 피드에 공개된 게시물을 먼저 표시한다. 내 식사가 없으면 첫 식사 기록, 평가 연습, 입맛 찾기를 제안한다. 새 식사 초안이 있으면 이어서 기록할 수 있다. 비회원 기록 이전은 옮길 수 있는 항목과 건수가 있을 때만 안내한다.
- **한입 팁**　사진 위에 작성자의 한마디를 두고 그 아래에 메뉴, 식당과 먹는 법을 적는다. 작성자가 시식 노트에 쓴 재료는 ‘떠올린 재료’로 구분한다. ‘시식 노트’를 열면 감각과 평가 항목을 자세히 볼 수 있다.
- **발견**　글에 직접 적은 동네 태그(예: `#강남역`)와 같은 식당의 같은 메뉴, 떠올린 재료를 기준으로 함께 볼 글을 찾는다. 현재 불러온 공개 글만 연결한다. 비공개 장소 정보로 동네를 채우지 않는다.
- **시안 비교**　개발 모드의 01~05에서 로고와 색상, 하단 탐색, 저장, 상세 화면은 공유한다. 01은 한입 팁을 읽고 02는 지도 핀과 메뉴를 넘긴다. 03은 사진 세 장의 표지를 바꾸고 04는 식감·맛·재료를 고른다. 05는 작성자가 남긴 메모와 시식 항목을 질문별로 펼친다. 02의 좌표는 로컬 예시에서만 가져온다.
- **내 식사**　‘저장한 식당’에 직접 쓴 식사와 북마크한 글을 식당별로 묶고 출처를 표시한다. 같은 이름에 서로 다른 주소가 확인되면 구분한다. 식당을 펼치면 개별 메뉴와 시식평, 공개 여부를 확인하고 원본을 수정하거나 북마크를 해제할 수 있다.
- **지도**　지도 탭과 ‘내 식사 → 지도 보기’는 같은 식당 핀과 카드를 쓴다. 선택한 핀 아래에 해당 식당의 메뉴를 보여 준다. 좌표가 없는 식당은 ‘위치 확인이 필요한 식당’에 모아 ‘핀 지정’을 제공한다. 사용자가 직접 수정한 위치는 해당 브라우저에만 저장된다고 안내한다.
- **예시**　취향의 가상 식당과 평가 연습 예시는 피드와 지도에 넣지 않는다. 개발 모드의 ‘내 식사’에서 강남역 메뉴로 연습할 수 있다. 저장한 연습은 이 브라우저에서 계정별로 보관하고 식당 목록과 지도에 표시한다.
- **로컬 게시물**　‘3곳을 내 게시물로 미리보기’를 선택하면 피드, 지도, 내 식사에 같은 세 기록을 표시한다. ‘내 글 · 로컬’과 ‘AI 예시 사진’으로 출처를 알린다. 식사 횟수와 점수에는 미리보기 중에만 반영한다. ‘로컬 게시물 숨기기’를 누르면 기존 연습과 실제 식사만 보인다.

## 바꾼 뒤 확인할 것

1. [메뉴 발견](http://127.0.0.1:5187/), [기존 피드](http://127.0.0.1:5187/classic), [지도](http://127.0.0.1:5187/#map), [가이드](http://127.0.0.1:5187/#guide), [입맛 찾기](http://127.0.0.1:5187/#taste), [평가 연습](http://127.0.0.1:5187/#practice), [내 식사](http://127.0.0.1:5187/#journal)에서 320px, 390px, 데스크톱 폭을 확인한다.
2. 빈 기록, 저장 후 재진입, 로그인 취소, 긴 메모, 키보드와 하단 여백을 살핀다.
3. `npm run check`와 `npm test`를 실행한다. [테마 검증](apps/web/tests/design.spec.js)은 색상을 바꾸어 로고와 저장 버튼의 실제 계산값을 확인한다. 계정 흐름은 `npm run test:auth`로 확인한다.
