# 테스트 웹 운영

## 공용 도구

[shared.mjs](../scripts/shared.mjs)가 `PERSONAL_DEVELOPER_ROOT` 또는 저장소 옆 `0.for-developer`를 찾는다.

| 대상 | 사용 경로 | 사용 범위 |
| --- | --- | --- |
| Firebase | `.secret/firebase/rawsensus-web-prod.json` | 웹 SDK 설정의 apiKey, appId, projectId, authDomain 네 필드 |
| Cloudflare | `scripts/lib/cloudflare.mjs` | 공용 로더가 읽은 개인 계정과 토큰을 Wrangler 자식 프로세스에 전달 |

Firebase 웹 앱 설정은 [Vite 설정](../apps/web/vite.config.js)에서 허용한 네 필드만 클라이언트에 포함한다. 관리용 키, CLI 세션, Cloudflare 토큰은 웹 코드와 분리한다. 공용 폴더가 없는 환경에서는 Firebase 콘솔의 기존 웹 앱 설정을 공용 루트의 위 경로에 준비한다.

## 계정과 데이터

Firebase 프로젝트는 `rawsensus-web-prod`, 웹 앱은 `rawsensus-web`이다. Google 로그인을 팝업으로 연다. 로그인에 성공하면 실제 Firebase 계정이 만들어질 수 있다. Firebase Authentication에서 `rawsensus.com`, `rawsensus-service.kickthebook.workers.dev`, `127.0.0.1`을 허용했다. 도메인이 바뀌면 Firebase Authentication의 승인된 도메인도 확인한다.

[Worker](../apps/web/worker/identity.ts)는 비공개 기록 조회와 쓰기 요청마다 Google 공개 키로 [Firebase ID 토큰](https://firebase.google.com/docs/auth/admin/verify-id-tokens)의 서명, 발급자, 프로젝트, 유효 시간, Google 로그인과 확인된 이메일을 검사한다. 검증한 UID로만 기록을 조회한다. 계정 정지나 토큰 취소 여부는 별도 조회하지 않는다. 로그인 세션을 없애도 이미 발급된 토큰은 만료 전까지 유효할 수 있다.

| 데이터 | 보관 위치 | 단위 |
| --- | --- | --- |
| 식사, 메모, 다섯 점수, 또 먹고 싶은 메뉴 표시 | D1 `rawsensus-journal`의 `journal_meals` | UID와 식사 ID |
| 기준 제품, 선호 방향, 입맛 찾기 진행과 응답 이력, 한 입 질문 | 같은 D1의 `taste_profiles` | UID당 한 프로필 |
| 식사 사진 | 비공개 R2 `rawsensus-meal-photos` | D1의 해당 식사에서 참조하는 JPEG 한 장 |
| 평가 연습, 댓글, 좋아요, 북마크 | 같은 D1의 `journal_activities` | UID와 활동 키. 댓글도 본인만 조회 |
| 직접 지정한 식당 핀, 개발 모드의 강남역 메뉴 연습 및 로컬 게시물, Plus 체험 상태 | 브라우저 | 비회원 또는 로그인한 계정별 |

## 기본 화면과 가이드 동기화

- `/`, `/guide`, `/guide/`는 새 가이드를 연다. `/classic`과 기존 해시 링크는 기존 웹 앱을 연다. Firebase 로그인은 공유하고 기록 목록은 구분한다.
- [0006_guide.sql](../apps/web/migrations/0006_guide.sql)의 `guide_records`에 인증한 UID와 기록 키로 저장한다. 시식 노트는 방문별 `entry:<id>`, 간단 평가는 메뉴별 `rating:<id>`와 이전 평가 목록을 사용한다. 가심비는 저장한 원화 금액 `paidPrice`, `fairPrice`로 계산한다. 메뉴별 재방문은 `series`, 매장은 `venue`로 묶는다.
- 로그인과 연결 복구, 화면 복귀 시 `GET /api/guide`로 본인 데이터를 읽는다. `PUT /api/guide`로 버전을 확인해 추가·수정·삭제한다. 충돌하면 계정 화면에서 선택한다. 비공개 R2 사진은 `GET /api/guide/:id/photo?key=...`에서 소유자와 키가 맞을 때만 내려준다. 공개 미리보기는 공용 피드에 게시되지 않는다.
- 비회원은 `rawsensus:local-guide:v1`, 로그인 후에는 `rawsensus:guide:v1:<uid>`와 계정별 IndexedDB 사진을 사용한다. 계정 화면에서 ‘비회원 기록 옮기기’를 눌러야 시식 노트와 간단 평가가 계정의 전송 대기열로 이동한다. ‘서버에 저장됨’을 확인한 뒤 사이트 데이터를 지운다. 비회원 데이터는 다른 도메인이나 기기에서 가져올 수 없다.
- 예시 게시물, 작성 중인 초안, 입맛 설정, 반응, 댓글, 팔로우, 북마크와 연습 결과는 가이드 동기화에서 제외한다. 지도 링크 조회에는 기존 API를 쓴다.

## 공개 피드

- [0003_public_feed.sql](../apps/web/migrations/0003_public_feed.sql)은 `journal_meals`에 게시물 ID, 공개 닉네임, 게시 시각을 추가한다. 기존 식사는 모두 비공개로 유지한다. 비회원 기록을 이전해도 자동 공개하지 않는다.
- 로그인한 소유자가 `PUT /api/meals/:id`로 식사를 저장할 때 `publicAuthor`를 보내면 공개한다. 닉네임을 적지 않으면 앱에서 ‘익명’을 보낸다. 필드를 생략하면 비공개다. 사진과 공개 상태는 같은 식사 버전으로 충돌을 확인한다.
- `GET /api/feed`는 로그인 없이 호출할 수 있다. 서버 게시 시각과 게시물 ID 순으로 30건씩 반환한다. 다음 페이지를 요청할 때는 응답의 `next`를 URL 인코딩해 `cursor`로 보낸다. 계정 UID와 이름, 개인 식사 ID, 사진 키, 댓글·좋아요·북마크는 공개하지 않는다.
- `GET /api/feed/:postId/photo?v=:version`은 게시 여부와 현재 버전을 확인해 해당 사진만 제공한다. 비공개로 전환한 뒤 기존 사진 URL은 404로 응답한다. 다시 게시하면 새 게시물 ID를 발급한다. 공개 중에 이미 내려받은 사본은 회수할 수 없다.
- 피드에 들어오거나 화면에 복귀할 때, 온라인 연결이 돌아올 때, 피드 새로고침을 누를 때 최신 글을 조회한다. 공개 목록과 사진 응답은 캐시하지 않는다.

## 지도 링크로 식당 입력

- [지원 형식](../apps/web/shared/mapLinks.js)은 네이버 지도·카카오맵·Google 지도 장소 링크다. 공유 문구나 내 식사에서 찾은 상호와 주소는 즉시 채운다. 장소나 공유 사진을 조회할 때 정리한 링크 한 개를 `POST /api/map-link`로 보낸다. 공유 메시지나 시식평을 전송하지 않는다.
- [공유용 이미지 검사](../apps/web/shared/mapImage.js)를 서버와 브라우저에서 사용한다. `og:image:secure_url`과 `og:image`에서 허용된 지도 서비스의 이미지 주소를 확인한다. 브라우저에서 해당 CDN에 직접 요청하며 리퍼러를 보내지 않는다. 이미지 로딩 중에도 저장할 수 있다. 사진과 이미지 URL은 식사 데이터, 공개 피드, R2에 포함하지 않는다.
- [조회 처리](../apps/web/worker/mapLookup.ts)는 지정된 지도 서비스의 단축 주소와 장소 ID로 만든 주소만 요청한다. 리디렉션마다 서비스와 경로를 다시 검사한다. 최대 3회, 4.5초, 공개 HTML 앞부분 64KiB 이내에서 이름과 주소, [장소 좌표](../apps/web/worker/mapGeo.ts)를 읽는다. 제공사가 조회를 제한하거나 메타데이터가 없으면 수동 입력을 유지한다. 인스턴스별로 IP당 분당 20회까지 허용한다.
- [0004_meal_map.sql](../apps/web/migrations/0004_meal_map.sql)은 식사별로 선택적 `map_info` 열을 추가한다. `mapInfo`의 주소, 지도 URL, 원본 단축 URL, 선택적 `point` 배열(위도, 경도)은 본인 식사에만 포함하고 공개 피드에서 제외한다. 좌표는 기존 JSON에 저장하므로 추가 마이그레이션이 필요 없다.
- Vite 5187은 지도 조회만 로컬에서 처리한다. 다른 API는 기존 Worker로 연결된다. 로컬 인증 테스트는 5190과 로컬 D1을 사용한다.
- 개발 전용 게시물 3건과 그에 대한 댓글, 좋아요, 북마크, 수정 사항은 `rawsensus:local-posts:v1:<기록 키>`에서 읽고 쓴다. 이 데이터는 화면에 표시할 때만 합치며 동기화와 비회원 기록 이전에서 제외한다. 일반 글쓰기의 서버 저장 동작은 그대로다.
- 클라이언트는 `GET /api/journal`의 응답 헤더 `X-Meal-Map: 1`이 있을 때만 식사 저장 시 지도 정보를 전송하고, `X-Meal-Point: 1`도 있을 때 좌표를 포함한다. 미지원 필드는 브라우저에 보존한다. 이전 클라이언트가 같은 URL과 주소로 좌표를 생략해 수정하면 Worker는 기존 좌표를 유지한다.
- 지도를 열 때 좌표가 없는 식당은 기존 지도 링크로 장소 정보를 다시 조회할 수 있다. 사용자가 ‘핀 지정’ 또는 ‘위치 수정’으로 저장한 위치는 `rawsensus:pins:v1:<기록 키>`에만 남는다. 수동 위치는 D1에 전송하지 않는다.

## 식사별 감각 기록

- [0005_tasting.sql](../apps/web/migrations/0005_tasting.sql)은 `journal_meals.tasting`에 선택 항목을 JSON으로 저장한다. 기존 식사의 값은 NULL이며 기존 메모와 점수는 유지한다. 새 Worker를 배포하기 전에 적용한다.
- `GET /api/journal`의 `X-Meal-Tasting: 1` 응답 헤더를 확인한 클라이언트는 식사 저장 시 `tasting`에 선택한 항목만 전송한다. 마지막 항목까지 지우면 null을 전송한다. 필드를 생략하는 이전 클라이언트가 수정해도 서버의 기존 값은 유지한다.
- 헤더가 없는 서버에는 감각 기록을 보내지 않는다. 이 경우 해당 기기에서만 볼 수 있다고 표시한다. 서버 교체 후 같은 버전의 기록을 다시 열고 수정 저장하면 함께 전송한다.
- 피드에 공개한 식사는 한마디와 감각 기록, 추가 메모가 공개된다. 지도 주소, 링크와 좌표는 제외한다. 감각 기록이 있는 비공개 식사를 이전 클라이언트에서 해당 필드를 생략한 채 공개로 바꾸려 하면 `400 tasting_review_required`를 반환한다. 최신 화면에서 내용을 확인한 뒤 공개할 수 있다.

## 저장과 복원

- 비회원은 `wse1`, 로그인한 사용자는 `rawsensus:v1:<uid>`에 기록과 전송 상태를 저장한다. 사진은 IndexedDB에서 읽는다. 로그아웃해도 로컬 캐시는 남는다. 공용 기기에서는 전송 상태를 확인한 뒤 로그아웃하고 사이트 데이터를 지운다.
- 이전에 로그인해 작성한 식사·취향·평가 연습·댓글·좋아요·북마크는 같은 주소와 브라우저에서 해당 계정에 로그인하면 자동 전송한다. 작성 시각이 없는 표시용 댓글과 가상 평가자 예시는 제외한다. 비회원 기록은 서버 조회를 마친 빈 계정에서 ‘비회원 기록 옮기기’를 눌러야 한다. 로컬 기록을 계정으로 옮기면 비회원 목록을 비우고 동기화를 시작한다.
- 로그인과 새로고침, 화면 복귀, 연결 복구 시 `GET /api/journal`로 본인 기록을 받는다. 계정 화면의 새로고침 버튼으로도 동기화할 수 있다. 실시간 구독은 사용하지 않는다.
- 식사는 `PUT /api/meals/:id`, 취향은 `PUT /api/taste`, 나머지 활동은 `PUT /api/activity`로 전송한다. 새 항목은 버전 0으로 요청한다. 서버 버전이 달라지면 409 응답을 받아 다시 조회하고, 양쪽에서 수정한 내용이 다르면 사용자가 선택한다.
- `journal_activities`에서 댓글과 완료 이력은 `comment:<게시물>:<댓글>`, `attempt:<제품>:<기록>`으로 저장해 서로 다른 기기에서 추가한 내용이 합쳐진다. 연습 초안은 `draft:<제품>`으로 관리한다. 평가 완료 시 해당 초안의 버전도 확인하고 완료 기록과 초안 해제를 한 SQL 문으로 처리한다.
- 좋아요는 `heart:<게시물>`, 북마크는 `bookmark:<가이드 또는 식사>`다. 해제하면 `active: false`, 초안을 지우면 `draft: null`인 행을 유지해 다음 조회 때 다른 기기에도 반영한다. 식사 기록의 `likes`는 재방문 의사로 별개다.
- 사진은 브라우저에서 긴 변 1280px 이하로 줄인다. 업로드는 최대 3MiB다. 조회는 `GET /api/meals/:id/photo?key=...`로 소유자와 사진 키를 확인한다. 사진 교체는 새 객체 저장, D1 수정, 이전 객체 삭제 순이다. DB 응답 유실이나 삭제 실패 시 참조가 없는 객체가 남을 수 있다.
- 통신 장애와 서버 오류는 최대 세 번 자동 재시도한다. ‘다시 시도’로 재전송할 수 있다. ‘서버와 동기화됨’ 표시 전에는 사이트 데이터를 지우지 않는다.

## 검증과 배포

일반 개발 서버 5187은 테스트 Worker로 API를 전달한다. 실제 기록을 쓰지 않으려면 `npm run test:auth`를 사용한다. 이 명령은 `demo-rawsensus` Firebase Auth 에뮬레이터 19099, 로컬 D1·R2를 쓰는 Wrangler 8789, 테스트 Vite 5190을 사용한다. 배포용 진입점은 에뮬레이터를 지원하지 않는다.

[Wrangler 설정](../apps/web/wrangler.jsonc)은 `rawsensus-service`에 웹 빌드와 Worker를 함께 배포한다. `/api`와 `/api/*`는 Worker가 먼저 처리한다. 기본 주소는 [rawsensus.com](https://rawsensus.com/)이다. Wrangler의 `routes`에 이 호스트만 Custom Domain으로 등록했다. Worker는 이 주소의 HTTP 앱 및 API 요청을 경로와 쿼리를 유지해 HTTPS로 보낸다. 정적 파일 경로 `/assets/`, `/practice/`, `/ramyun/`은 Cloudflare가 직접 처리한다.

기존 Cloudflare Pages 프로젝트 `rawsensus-web`과 해당 프로젝트를 가리키던 `rawsensus.com`의 CNAME은 제거했다. 같은 이름의 Firebase 웹 앱은 Google 로그인에 계속 쓴다.

1. 저장소 루트에서 `npm run check`, `npm run test:worker`, `npm run test:auth`, `npm test`를 실행한다.
2. `npm run deploy:dry`로 빌드와 DB, PHOTOS, ASSETS 바인딩을 확인한다.
3. 원격 D1에 적용할 [마이그레이션](../apps/web/migrations/)이 있으면 검토한 뒤 `npm run db:migrate`로 적용한다. 배포 명령은 스키마를 변경하지 않는다.
4. 배포할 때 `npm run deploy`를 실행한다. 배포 버전과 주소, 첫 화면, 비회원의 공개 피드 200과 개인 기록 401 응답, R2 공개 비활성화 상태를 확인한다.

[Worker 기본 주소](https://rawsensus-service.kickthebook.workers.dev/)와 [rawsensus.com](https://rawsensus.com/)은 같은 코드와 D1, R2를 쓴다. 브라우저의 로그인 세션과 비회원 기록은 접속 주소별로 분리된다. 기존 계정 기록이 동기화됐다면 새 주소에서 같은 Google 계정으로 로그인해 불러올 수 있다. 두 주소는 공개 테스트 환경이다. [응답 헤더](../apps/web/public/_headers)에 검색 색인 제외 요청을 설정했다. 정식 서비스 전에는 제조사 이미지의 공개 사용 범위, 지도 트래픽, 계정 데이터 정책을 점검한다.
