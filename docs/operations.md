# 테스트 웹 운영

## 공용 도구

[shared.mjs](../scripts/shared.mjs)가 `PERSONAL_DEVELOPER_ROOT` 또는 저장소 옆 `0.for-developer`를 찾는다.

| 대상 | 사용 경로 | 사용 범위 |
| --- | --- | --- |
| Firebase | `.secret/firebase/rawsensus-web-prod.json` | 웹 SDK 설정의 apiKey, appId, projectId, authDomain 네 필드 |
| Cloudflare | `scripts/lib/cloudflare.mjs` | 공용 로더가 읽은 개인 계정과 토큰을 Wrangler 자식 프로세스에 전달 |

Firebase 웹 앱 설정은 [Vite 설정](../apps/web/vite.config.js)에서 허용한 네 필드만 클라이언트에 포함한다. 관리용 키, CLI 세션, Cloudflare 토큰은 웹 코드와 분리한다. 공용 폴더가 없는 환경에서는 Firebase 콘솔의 기존 웹 앱 설정을 공용 루트의 위 경로에 준비한다.

## 계정과 데이터

Firebase 프로젝트는 `rawsensus-web-prod`, 웹 앱은 `rawsensus-web`이다. Google 로그인을 팝업으로 연다. 로그인에 성공하면 실제 Firebase 계정이 만들어질 수 있다. 기존 도메인을 유지하면서 테스트 Worker 호스트와 `127.0.0.1`을 허용했다. 도메인이 바뀌면 Firebase Authentication의 승인된 도메인도 확인한다.

- 비회원은 기존 `wse1`, 로그인한 사용자는 `rawsensus:v1:<uid>`에 저장한다. IndexedDB의 사진은 각 기록의 키로 불러온다.
- 비어 있는 계정에서만 비회원 기록 옮기기를 제공한다. 저장한 뒤 비회원 목록을 비우며, 계정 간 자동 병합은 하지 않는다.
- 로그아웃 시 해당 계정 화면과 임시 입력은 닫힌다. 이 브라우저에 저장한 기록은 남는다. 공용 기기의 로컬 데이터에 대한 접근 통제나 기기 간 동기화는 제공하지 않는다.
- [계정 테스트](../apps/web/tests/auth.spec.js)는 `demo-rawsensus`와 로컬 에뮬레이터 19099, 테스트용 Vite 5190을 쓴다. 빌드에서는 실제 웹 설정을 선택한다.

## Worker 배포

[Wrangler 설정](../apps/web/wrangler.jsonc)은 `apps/web/dist`만 배포한다. 저장소 루트에서 `npm run deploy:dry`로 확인한 후 배포할 때 `npm run deploy`를 실행한다. 둘 다 빌드를 먼저 한다. 기존 Pages 사이트와 도메인 연결은 유지한다.

[테스트 Worker](https://rawsensus-service.kickthebook.workers.dev/)는 주소를 아는 사람이 볼 수 있는 공개 테스트 환경이다. [응답 헤더](../apps/web/public/_headers)에 검색 색인 제외 요청을 설정했다. 정식 서비스 전에는 제조사 이미지의 공개 사용 범위, 지도 트래픽, 계정 데이터 정책을 점검한다.
