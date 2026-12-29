# Rawsensus 작업 기준

- 화면을 바꾸기 전에 [DESIGN.md](DESIGN.md)와 해당 기능의 기존 UI를 확인한다. 공통 버튼, 시트, 토큰, 기록 저장 방식을 먼저 재사용한다.
- 앱 시작과 화면 조합은 `apps/web/src/app`, 여러 화면에서 쓰는 UI는 `ui`, 화면별 로직은 `features`에 둔다. 파일이 길어지면 화면 단계나 데이터 처리 역할에 따라 나눈다.
- 웹 소스와 테스트는 파일당 200줄 이내를 목표로 한다. 공통 디자인 규칙을 바꾸면 CSS 변수와 DESIGN.md를 함께 갱신한다.
- 기존 설문 원본은 `legacy/survey`에 보존한다. 현재 웹과 인증, 배포는 [운영 메모](docs/operations.md)를 따른다.
- 로직 변경 후 `npm run check`, `npm test`, `npm run build`로 확인한다. 계정 변경에는 `npm run test:auth`도 실행한다.
