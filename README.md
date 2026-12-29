# Rawsensus

사용자가 식사를 기록하고, 같은 제품을 기준으로 입맛을 비교해 함께 만드는 미식 가이드의 테스트 버전이다.

[모바일 테스트](https://rawsensus-service.kickthebook.workers.dev/) · [디자인 규칙](DESIGN.md) · [화면과 데이터 기획](apps/web/README.md) · [로그인과 배포](docs/operations.md)

## 로컬 실행

Node 24.18과 Chrome으로 확인했다. 저장소 루트에서 실행한다.

```sh
nvm use
npm run setup
npm run dev
```

[피드](http://127.0.0.1:5187/) · [입맛 찾기](http://127.0.0.1:5187/#taste) · [평가 연습](http://127.0.0.1:5187/#practice) · [지도](http://127.0.0.1:5187/#map)

공용 설정은 형제 폴더 `../0.for-developer`를 참조한다. 다른 위치에서는 `PERSONAL_DEVELOPER_ROOT`로 지정한다. 필요한 파일과 인증 범위는 [운영 메모](docs/operations.md)에 있다.

## 작업 위치

| 위치 | 역할 |
| --- | --- |
| [앱 구성](apps/web/src/app/) | 탭 이동, 화면 조합, 오버레이 진입점 |
| [기능](apps/web/src/features/) | 피드, 식사, 가이드, 취향, 평가 연습, 계정, 명성, 초기 비교 시안 |
| [공통 UI](apps/web/src/ui/) | 버튼, 시트, 책갈피, 브랜드, 사진, 제품 이미지 |
| [스타일](apps/web/src/styles/) | 공통 토큰과 레이아웃, 영역별 CSS |
| [테스트](apps/web/tests/) | 모바일 동선, 계정 전환, 테마 변경 회귀 테스트 |
| [도구](scripts/) | 공용 폴더 경로, 코드 길이 검사, Worker 배포 |
| [과거 설문 프로젝트](legacy/survey/) | 기존 rawsensus-data의 문서, 생성 도구, 시드 원본. 웹 의존성, 빌드, 배포에서 제외 |

## 수정 후 검증

- `npm run check`가 JS 타입 검사, 린트, 포맷, 웹 소스와 테스트의 파일 길이를 순서대로 확인한다.
- `npm test`가 로컬 Vite와 Chrome으로 화면과 입력 흐름을 확인한다. 기존 5187 서버를 재사용할 수 있다.
- `npm run test:auth`가 임시 Firebase Auth 에뮬레이터와 별도 Vite 서버를 시작하고 종료한다.
- `npm run build`가 `apps/web/dist`를 만든다. `npm run deploy:dry`로 배포 전 패키지를 확인한다.

## 현재 데이터 범위

피드 예시와 가상 평가자는 시연 데이터다. Google 로그인은 기존 Firebase 프로젝트를 사용한다. 식사, 취향, 댓글, 명성, 사진은 브라우저에만 저장한다. 실제 사용자끼리 글을 교환하는 기능, 서버 백업, 유료 결제는 아직 없다. 비회원 기록은 로그인 후 비어 있는 계정으로 직접 옮길 수 있다. 같은 기기여도 접속 주소나 브라우저가 달라지면 저장 공간이 달라진다.
