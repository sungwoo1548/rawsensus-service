# Rawsensus Data — TODO

> **최종 업데이트:** 2026-04-06

---

## Phase 1: MVP 런칭용 시드 (경로 C)

LLM으로 초기 설문 생성. 소스 데이터 없이 바로 사용.

- [ ] `prompts/seed-generation.md` — 시드 설문 생성 프롬프트 작성
- [ ] Claude로 시드 질문 10문항 생성
- [ ] 가중치 검증 (V1~V6)
- [ ] `questions/seed/2026-W16-seed.json` 저장
- [ ] 유형명 매핑 테이블 작성 (`type-names/mapping.json`)
- [ ] `scripts/validate-questions.ts` — 검증 스크립트
- [ ] `scripts/insert-to-db.ts` — Supabase INSERT 스크립트
- [ ] DB INSERT → 프론트 E2E 확인

---

## Phase 2: 소스 수집 + 척도 추출 (경로 A → B)

### 소스 수집
- [ ] 타겟 커뮤니티/플랫폼 선정 (에타, 블라인드, 트위터, 네이트판 등)
- [ ] 수집 방법 결정 (수동 복사 / API / 크롤링)
- [ ] `sources/README.md` — 소스 수집 가이드 작성
- [ ] 파일럿: 1개 주제 댓글 수집 (예: "이성친구 단둘이 밥")
- [ ] `scripts/collect-comments.ts` — 수집 스크립트 (또는 수동)
- [ ] 댓글 데이터 JSON 구조 확정 + 저장

### 척도 추출
- [ ] 댓글 분류 기준 정의 (카테고리 라벨링)
- [ ] `prompts/comment-classify.md` — LLM 댓글 분류 프롬프트
- [ ] `scripts/analyze-scale.ts` — 추천수/대댓글 기반 척도 산출
- [ ] 파일럿: 1개 주제 척도 추출 → `scales/` 저장
- [ ] 척도의 사회적 평균(social_mean) + 논쟁성(controversy) 산출

### 척도 → 설문 (경로 B)
- [ ] `prompts/scale-to-question.md` — 척도 기반 설문 생성 프롬프트
- [ ] `scripts/generate-from-scale.ts` — 척도 → 설문 자동 생성
- [ ] 선택지별 퍼센타일 매핑 ("이 답변은 상위 X%")
- [ ] 파일럿: 1개 척도 → 설문 문항 생성 + 검증
- [ ] 시드 설문(경로 C)의 가중치를 척도 기반으로 재보정

---

## Phase 3: 공식 통계 기반 (경로 D)

- [ ] 활용 가능한 통계 소스 리스트업
  - [ ] 한국리서치 / 엠브레인
  - [ ] 대학내일 20대 연구소
  - [ ] 통계청 사회조사
  - [ ] 연애/심리 관련 논문
- [ ] 통계 데이터 정규화 → `sources/statistics/` 저장
- [ ] `scripts/generate-from-stats.ts` — 통계 → 설문 생성
- [ ] 통계 분포를 선택지 가중치에 매핑
- [ ] 결과 표시 시 "전체 응답자 중 상위 X%" 문구 연동

---

## 지속: 주간 콘텐츠 운영

- [ ] 매주 새 주제 선정 (트렌드/이슈 기반)
- [ ] 소스 수집 (경로 A) 또는 LLM 생성 (경로 C) 또는 통계 활용 (경로 D)
- [ ] 설문 10문항 생성 + 검증 + DB INSERT
- [ ] 자동화: GitHub Actions 파이프라인 (Phase 3+)
