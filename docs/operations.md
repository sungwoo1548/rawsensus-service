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

[Worker](../apps/web/worker/identity.ts)는 요청마다 Google 공개 키로 [Firebase ID 토큰](https://firebase.google.com/docs/auth/admin/verify-id-tokens)의 서명, 발급자, 프로젝트, 유효 시간, Google 로그인과 확인된 이메일을 검사한다. 검증한 UID로만 기록을 조회한다. 계정 정지나 토큰 취소 여부는 별도 조회하지 않는다. 로그인 세션을 없애도 이미 발급된 토큰은 만료 전까지 유효할 수 있다.

| 데이터 | 보관 위치 | 단위 |
| --- | --- | --- |
| 식사, 메모, 다섯 점수, 또 먹고 싶은 메뉴 표시 | D1 `rawsensus-journal`의 `journal_meals` | UID와 식사 ID |
| 기준 제품, 선호 방향, 입맛 찾기 진행과 응답 이력, 한 입 질문 | 같은 D1의 `taste_profiles` | UID당 한 프로필 |
| 식사 사진 | 비공개 R2 `rawsensus-meal-photos` | D1의 해당 식사에서 참조하는 JPEG 한 장 |
| 평가 연습, 댓글, 좋아요, 북마크 | 같은 D1의 `journal_activities` | UID와 활동 키. 댓글도 본인만 조회 |
| Plus 체험 상태 | 브라우저 | 비회원 또는 로그인한 계정별 |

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
4. 배포할 때 `npm run deploy`를 실행한다. 배포 버전과 주소, 첫 화면, 미인증 API의 401 응답, R2 공개 비활성화 상태를 확인한다.

[Worker 기본 주소](https://rawsensus-service.kickthebook.workers.dev/)와 [rawsensus.com](https://rawsensus.com/)은 같은 코드와 D1, R2를 쓴다. 브라우저의 로그인 세션과 비회원 기록은 접속 주소별로 분리된다. 기존 계정 기록이 동기화됐다면 새 주소에서 같은 Google 계정으로 로그인해 불러올 수 있다. 두 주소는 공개 테스트 환경이다. [응답 헤더](../apps/web/public/_headers)에 검색 색인 제외 요청을 설정했다. 정식 서비스 전에는 제조사 이미지의 공개 사용 범위, 지도 트래픽, 계정 데이터 정책을 점검한다.
