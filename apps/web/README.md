# Rawsensus

사용자가 같은 질문에 답하고 직접 식사를 기록하며 함께 만드는 미식 가이드. 미쉐린이 [공개한 다섯 기준](https://guide.michelin.com/us/en/article/features/the-michelin-guide-101)을 참고한 독립 기획이다. 내부 평가 양식이나 공식 인증을 사용하지 않는다.

## 실행

루트 [실행 가이드](../../README.md)와 [디자인 규칙](../../DESIGN.md)을 참조한다. Node 24.18과 Chrome으로 검증한다.

## 모바일 UX

[로컬 식사 피드](http://127.0.0.1:5187/)에서 시작한다. 설치 없이 브라우저에서 사용한다. 가로 폭 480px 이하에서는 화면을 채우고 큰 화면에서는 최대 430px로 표시한다. 헤더에는 [입맛의 지문 심볼](public/mark.svg)과 [손글씨 로고](public/wordmark.svg)를 함께 표시한다. 브라우저 탭에는 작은 크기에 맞게 선을 굵게 그린 [파비콘](public/favicon.svg)을 쓴다.

- 피드에는 사용자가 명시적으로 공개한 식사만 최신 게시 순으로 표시한다. 공개 글이 없으면 첫 게시 방법을 안내한다. 검색, 좋아요, 저장 탭은 불러온 공개 글을 대상으로 한다. 이전 글은 ‘더 보기’로 불러온다. 지도와 가이드는 별도의 예시 식당 목록을 쓴다.
- 로그인한 사용자는 작성·수정 화면에서 ‘피드에 공개’를 켜고 게시할 수 있다. 공개 닉네임을 비워 두면 ‘익명’으로 표시한다. 비회원도 식당, 메뉴, 기록, 맛 점수와 사진을 볼 수 있다. 공개를 끄고 ‘비공개로 저장’을 누르면 서버에 반영된 뒤 피드에서 내려간다.
- 어느 탭에서든 하단 ＋를 누르면 시식 노트가 열린다. 식당과 메뉴만 필수다. 작성창을 닫아도 같은 탭에서 같은 진입점으로 돌아오면 초안이 남는다. 탭을 새로고침하거나 종료하면 미저장 초안은 사라진다.
- ‘이 집을 기억할 한마디’에 특징을 담는다. 첫입에 단맛이 두드러졌다면 배, 꿀, 조청 등 무엇을 닮았는지 고른 뒤 강도와 받쳐준 맛도 남길 수 있다. 향과 재료, 질감과 무게, 끝맛과 지속 시간, 추가 메모는 각각 건너뛸 수 있다.
- [SCA의 커피 평가 체계](https://sca.coffee/value-assessment/)를 참고해 관찰한 감각과 완성도 점수를 구분했다. [World Coffee Research의 감각 어휘집](https://worldcoffeeresearch.org/resources/sensory-lexicon)의 향미 비교 방식과 [WSET의 와인 시음 항목](https://www.wsetglobal.com/media/6916/wset_l2wines_sat_en_may2019.pdf#page=1)의 무게감과 여운을 음식에 맞게 재구성했다.
- 같은 식당 이름을 입력하면 지난 방문 기록을 펼쳐 볼 수 있다. 평가표는 원하는 항목만 채우고 ‘미리보기’에서 사진과 시식평, 점수, 공개 범위와 평가자 이름을 확인한다. ‘계속 쓰기’로 돌아가 내용을 다듬을 수 있다.
- 식당 칸에 네이버 지도·카카오맵·Google 지도의 장소 링크나 공유 문구를 붙여넣는다. 상호와 주소가 포함된 공유 문구는 바로 채운다. 링크만 있으면 저장한 식사와 지도에서 확인 가능한 정보를 사용한다. 상호를 확인할 수 없으면 직접 입력한다. 버튼으로 붙여넣기가 차단된 브라우저에서는 식당 칸을 길게 눌러 붙여넣는다.
- 장소 카드에 지도 서비스, 식당 이름, 주소와 불러올 수 있는 공유 사진이 보인다. 카드를 누르면 지도가 열리고, ‘수정’을 누르면 이름과 주소를 고칠 수 있다. ‘연결 해제’를 누르면 식당 이름은 남는다. 공유 사진은 식사 사진으로 저장하지 않는다. 주소와 링크는 나만 볼 수 있다. 서버가 지도 정보나 감각 기록 중 어느 한쪽을 지원하지 않으면 해당 항목은 이 브라우저에만 남는다.
- 내 식사에는 직접 작성한 기록만 표시한다. 메뉴, 식당, 메모를 검색하거나 평가를 추가할 수 있다. 기존 글을 수정하면 기록 수와 활동 포인트는 유지된다.
- 사용자 사진 한 장은 긴 변이 최대 1280px인 JPEG로 줄여 IndexedDB에 보관한다. meals의 photoKey가 사진을 가리킨다. 원본 파일은 바꾸지 않는다. 로그인하면 비공개 R2에 업로드하고 다른 기기에서는 사진이 화면에 가까워질 때 불러온다. 사이트 데이터를 지우면 비회원 기록과 서버에 전송되지 않은 변경이 사라진다.
- 하단 취향에서 입맛 찾기와 한 입 질문을 시작한다. 반복해서 먹고 싶다고 표시한 메뉴도 이곳에 모인다.

## 입맛을 묻는 방식

라면은 맵기, 탄산음료는 단맛, 과자는 짠맛을 묻는다. 예를 들어 신라면 국물을 떠올리고 ‘덜 맵게’, ‘이 정도로’, ‘더 맵게’ 중 하나를 고른다. 맛이 낯설면 익숙한 제품으로 기준을 바꿀 수 있다. 이때 해당 질문에만 다시 답한다. 결과는 ‘진라면 순한맛보다 더 맵게’처럼 비교 기준과 방향을 함께 보여 준다. 제품을 선택한 이유나 매운맛을 견디는 한계는 추정하지 않는다.

## 평가 연습하기

[평가 연습](http://127.0.0.1:5187/#practice)은 취향과 내 식사에서 연다. 제품을 고르면 해당 제품의 평가표, 작성 중인 노트 또는 완료 기록을 연다.

| 종류 | 연습할 제품 | 평가 순서 |
|---|---|---|
| 라면 | 신라면, 진라면 순한맛, 안성탕면, 얼큰한 너구리 | 국물 향, 맵기, 짠맛, 감칠맛, 면 탄력 |
| 과자 | 포카칩 오리지널, 허니버터칩 오리지널, 새우깡 오리지널, 꼬북칩 초코츄러스맛 | 향, 단맛, 짠맛, 바삭함, 여운 |
| 음료 | 코카콜라 오리지널, 펩시 제로슈거 라임, 칠성사이다 오리지널, 환타 오렌지 | 향, 단맛, 신맛, 탄산감, 여운 |

1. 항목별 강도를 1(거의 없음)부터 5(매우 강함)까지 표시한다. 시식 조건은 선택 사항이다. 항목별 관찰 방법은 평가 방법에서 확인한다.
2. 질문을 보고 시식 노트를 쓴다. 제품 바꾸기를 누르면 이전 제품의 초안은 남고 다른 제품을 평가할 수 있다. 목록에서 작성 중인 제품은 이어서 쓰기로 표시한다.
3. 저장한 뒤 같은 제품을 맛본 가상 평가자 3명의 문장과 강도를 비교한다. 가장 큰 차이가 난 항목에는 다음 시식 팁을 보여 준다. 해당 제품의 두 번째 기록부터는 이전 기록을 읽고 직전 평가와 비교할 수 있다.
4. 재료와 제조 이야기는 결과 화면에서 각 출처로 연결한다. 제품별 내용과 예시 노트는 [라면](src/features/practice/practiceRamyun.js), [과자](src/features/practice/practiceSnacks.js), [음료](src/features/practice/practiceDrinks.js) 파일에 있다. 제품 사진은 종류를 알아볼 수 있도록 쓴 예시로, 소개에 참고한 용량과 포장 형태가 다를 수 있다.

Rawsensus가 작성한 연습용 관능 평가표다. 향미와 식감을 구분하는 방법은 [묘사분석에 의한 면의 관능적 특성 연구](https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002611450)를 참고했다. 다섯 항목과 척도는 이 시안을 위해 정했다. 강도가 높아도 맛의 선호나 식당 평가 점수에는 반영하지 않는다.

## 초기 비교 시안

| 진입 | 질문 | 관찰 지표 |
|---|---|---|
| A 제품 카드 | 여러 제품을 고르면 부담 없이 취향을 표현할까? | 시작 대비 완료율, 첫 식사 저장률 |
| B 둘 중 하나 | 두 제품 비교가 고민 시간을 줄일까? | 쌍별 응답 시간과 건너뜀 비율 |
| C 취향 노트 | 한 화면에서 고르면 수정이 쉬울까? | 수정 후 저장률, 모바일 이탈률 |

시안 전환 시 같은 사용자 데이터를 유지한다. 비교 실험에서는 첫 방문자를 무작위로 한 가지 시안에 배정하고 동일한 제품군으로 비교한다. B의 상대 선호는 절대적인 비선호로 해석하지 않는다. 화면에 표시하는 맛의 단서는 임시 제품 태그다. 브랜드 선호, 가격, 습관의 영향도 있으므로 관능 검사 결과로 간주하지 않는다.

## 실제 데모 데이터

비회원의 기존 localStorage 키는 `wse1`, Google 로그인 후에는 `rawsensus:v1:<uid>`다. 아래는 축약 예시다. 로그인 후에는 Firebase 인증을 거쳐 식사, 취향, 평가 연습, 댓글, 좋아요와 북마크를 D1에 저장한다. 로컬의 cloud 필드는 항목별 버전과 전송 대기 여부, 식사 사진 키를 보관한다. 제품의 가상 평가 예시와 Plus 체험 상태는 전송하지 않는다. [계정 동작](../../docs/operations.md)을 참조한다.

```json
{
  "practices":{"shin":{"draft":null,"attempts":[{"id":"a1","time":1798440000000,"values":[3,5,2,4,3],"condition":"기본 조리","note":"삼키고 나니 구수한 향이 남았다."}]}},
  "tasteProgress":null,
  "tastePreferences":{"heat":{"anchor":"shin","direction":"less"},"sweetness":{"anchor":"coke","direction":"same"},"saltiness":{"anchor":"pocachip","direction":"any"}},
  "answers":{"0":[0,3],"1":[-2],"2":[1]},
  "history":[{"time":1798440000000,"answers":{"0":[0,3]},"variant":0}],
  "polls":[{"q":0,"value":"라떼","time":1798440000000}],
  "meals":[{"id":"m1","time":1798440000000,"place":"연희면옥","dish":"들깨 칼국수","tasting":{"signature":"한 그릇 가득 들깨 구름","lead":"감칠맛","nuance":"다시마","aromas":["들기름"],"body":"묵직함","finish":"고소함","duration":"길게 남음"},"note":"식으면서 국물이 한층 걸쭉해졌다.","scores":[4,5,4,4,null],"likes":true}],
  "hearts":{"m1":true},
  "saved":["m1"],
  "comments":{"m1":[{"id":"c1","author":"비회원","text":"수육과 잘 어울렸다","time":1798440000000}]},
  "pro":false
}
```

- tasteProgress에는 작성 중인 단계(step)와 답변(preferences)을 저장한다. 완료하면 tastePreferences에 최종 답변을 저장하고 history에 reference-v1 이력을 추가한다. anchor는 기준 제품 ID, direction은 less, same, more 중 하나다. any는 강도 무관, unknown은 판단이 어렵다는 뜻이다. 건너뛴 항목은 최종 답변에서 제외한다.
- 기존 시안의 answers는 라면·탄산음료·과자 순서로 0부터 시작하며 제품 번호도 0부터다. -1은 선호 제품 없음, -2는 미경험, 빈 값은 미응답이다. 선택 즉시 저장하고 완료하면 history에 스냅샷을 추가한다. 현재 버전은 제품 순서 변경 시 데이터 이관이 필요하다.
- `meals[].tasting`은 식사별 감각 기록이다. 한마디 `signature`는 40자까지, 직접 떠올린 재료 `ingredient`는 24자까지 쓴다. 비워 둔 항목은 저장하지 않는다. 실제 원재료를 단정하지 않는다. 기존 `note`는 추가 메모로 유지한다. [표현 목록과 검증](shared/sensory.js)은 화면과 Worker에서 함께 사용한다.
- scores는 재료·조리·조화·개성·일관성 순서로 1~5점이다. 보류는 null이다. likes는 재방문 희망 표시이며 미체크는 부정 평가로 쓰지 않는다.
- hearts는 피드의 좋아요, saved는 저장한 게시물과 가이드 식당의 ID 목록이다. 댓글과 연습 완료 기록은 건마다 ID를 부여해 별도로 전송한다. 피드에 남긴 댓글도 본인만 볼 수 있다. 공개 글의 댓글은 게시물 ID, 내 식사의 댓글은 개인 식사 ID에 연결된다.
- practices는 제품 ID별로 draft와 attempts를 보관한다. 이전 버전의 shinPractice 데이터는 신라면 기록으로 읽어 다음 연습 저장 시 함께 이관한다. draft는 진행 단계(step), 다섯 항목의 강도(values), 시식 조건(condition), 시식 노트(note)를 담는다. 완료 시 attempts 맨 앞에 시각과 함께 저장하고 draft를 비운다. values는 위 평가표 순서다. 연습을 반복해도 식사 횟수, 입맛 찾기 응답, 피드 게시물은 바뀌지 않는다.
- 활동 명성은 저장된 실제 식사 기록당 10P에 연습한 제품별로 첫 완료 5P를 더한다. 같은 제품을 다시 평가해도 점수는 한 번만 받는다. 현재 12종으로 최대 60P까지 쌓인다. 50P부터 미식 기록가다. 데모용 예시 기록은 제외한다. 댓글 수와 결제 여부는 무관하다.
- Plus는 월 4,900원 가설이다. 체험 화면의 재방문 희망자 14/20은 가상 예시다. 실제 추천 정확도와 유료 수요는 미검증이다.

## 출시용 데이터 모델 제안

| 엔터티 | 주요 필드 | 규칙 |
|---|---|---|
| users, products | id, display_name / id, category, sku, recipe_version, tags | 제품 리뉴얼은 새 버전으로 분리 |
| preference_events | id, user_id, prompt_version, dimension, anchor_product_id, direction, shown_ids, selected_ids, response_kind, source, answered_at | 기준 제품과 선호 방향을 함께 저장하고 강도 무관, 모름, 건너뜀을 구분 |
| restaurants, meals | restaurant_id, branch / meal_id, user_id, restaurant_id, visited_at, visibility, sponsorship, verification | 기본 비공개, 명시적 공개만 집계 |
| dishes, reviews | meal_id, menu_name / review_id, meal_id, five_scores, revisit_intent, note, submitted_at | 재방문 전 시간적 일관성은 보류, 취향과 완성도를 분리 |
| comments | id, review_id, user_id, parent_id, body, status | 리뷰 제출 전 타인의 평가 숨김, 차단·신고 지원 |
| practice_attempts | id, user_id, product_id, rubric_version, sensory_values, condition, note, completed_at, visibility | 기본 비공개, 연습을 마친 후 공개에 동의한 다른 평가자의 기록만 비교 |
| reputation_events | user_id, reason, source_id, delta, created_at | 동일 원인 중복 적립 방지, 철회 내역도 기록 |
| guide_decisions | restaurant_id, edition, evidence_ids, status, decided_at | 추천 접수 → 독립 방문 → 의견 차이 시 추가 방문 → 합의 → 정기 재검토 |
| subscriptions | user_id, plan, status, expires_at | 추천 상세 열람만 허용, 선정과 분리 |

강도 응답은 질문과 기준 제품이 같은 경우에만 비교한다. 강도 무관, 모름, 건너뜀은 강도 비교에서 제외한다. 초기 시안에서는 공통 질문에 모두 답한 사용자끼리 비교한다. 미경험과 건너뜀은 제외한다. 예를 들어 복수 선택은 공통 선택 수를 합집합 크기로 나누고 양자 비교는 같은 쌍의 일치율을 쓴다. 유사 집단이 작으면 개인화 결과를 숨기고 전체 응답 수를 보여준다. 반복 방문은 식당별 사용자 한 표로 묶고 조작 의심 기록과 협찬 기록은 선정에서 제외한다.

## 수익화 순서

1. 무료로 기록·댓글·공동 가이드 열람을 제공하고 재방문 기록이 쌓이는지 확인한다.
2. 충분한 표본이 생기면 Plus에서 유사 취향 그룹의 메뉴별 재방문 의사와 표본 수를 제공한다. 체험 시작, 반복 조회, 실제 전환을 따로 측정한다.
3. 매장에는 익명 집계 리포트의 지불 의사를 검증한다. 평가자 정보, 순위 조정, 댓글 삭제 권한은 판매하지 않는다. 식사비 지원은 추후 마케팅 캠페인으로 분리하고 지원 사실을 표시한다.

## 서울 겨울호 미리보기

기본 URL은 식사 피드이며 하단 가이드 탭에서 서울 겨울호를 연다. #a, #b, #c로 입맛 찾기에 직접 진입한다. 가이드의 식당명, 지역, 가격, 방문 경험, 평가 문구는 모두 시연용 창작이다. 실제 취재 결과나 미쉐린 등재 정보가 아니다. public의 음식 사진은 [Unsplash](https://unsplash.com/license) 참고 사진이며 원본 주소는 https://images.unsplash.com/photo- 뒤에 파일명에서 .jpg를 뺀 값을 붙인다. 식당별 사진과 메뉴는 실제 일치 여부를 보증하지 않는다.

[카탈로그](src/features/guide/catalog.js)의 정적 식당 예시는 id, area, kind, name, dish, title, desc, price, notes, img로 구성한다. 로컬 객체 saved에는 저장한 가이드 식당 ID와 공개 게시물 ID를 기록한다. 가이드에서는 식당만 집계한다. 현재는 식당 상세에서 식당명과 메뉴만 기록 양식으로 복사한다. 정식판에서는 고정 지점 ID와 방문일, 비용 부담 주체, 평가 근거, 독립적인 재방문 기록을 연결한 뒤 편집 검수와 공개 여부 결정을 거친다.

## 입맛 찾기와 지도

- [입맛 찾기](http://127.0.0.1:5187/#taste)는 맵기, 단맛, 짠맛 순으로 진행한다. 이전 세 시안은 #a, #b, #c에서 따로 확인한다. 예전 제품 선택(answers, tasteDraft)은 보존하며 맛의 강도로 변환하지 않는다.
- 결과의 추천은 일부 기본 기준 제품과 응답 방향을 가상 메뉴에 수작업으로 연결한 예시다. 연결된 메뉴가 여러 개라면 다른 메뉴로 넘기거나 해당 식당의 가이드와 지도를 열 수 있다. 기준 제품을 바꾼 항목이나 강도 무관, 모름, 건너뜀은 메뉴 추천에서 제외한다.
- [지도](http://127.0.0.1:5187/#map)는 가이드 다섯 곳의 동네 중심 예시 좌표를 표시한다. 개인 식사 기록은 위치 정보가 없으므로 지도에 표시하지 않는다. 기기 위치 권한은 사용하지 않는다. 지도 화면을 열면 보이는 영역의 배경 타일을 외부에서 가져온다. 인터넷 연결이 없으면 배경이 표시되지 않을 수 있다.
- 지도는 Leaflet으로 표시한다. 로컬 개발에서는 [Stadia Maps](https://docs.stadiamaps.com/authentication/), 테스트 Worker에서는 [OpenStreetMap 표준 타일](https://operations.osmfoundation.org/policies/tiles/)을 쓴다. 배경 오류 시에도 동네 표시와 재시도 기능을 제공한다.

## 제품 이미지

입맛 찾기, 평가 연습, 기존 비교 시안은 같은 제품 사진을 쓴다. 입맛 찾기에서 과자와 음료의 기준을 바꾸면 질문 옆 가운데 사진과 기준 카드, 결과 화면에 선택한 제품이 표시된다. 상단 그릇은 AI로 생성한 조리 예시다. 아래는 테스트 시연용으로 사용한 제조사 사진으로 공개 서비스 사용 권한은 별도로 확인해야 한다.

| 제품 | 제조사 페이지 | 원본 |
|---|---|---|
| 신라면 | [농심](https://brand.nongshim.com/shinramyun/main/index) | [JPG](https://image.nongshim.com/non/pro/1734997151278.jpg) |
| 진라면 순한맛 | [오뚜기](https://www.otoki.com/product/otoki-brand-04) | [PNG](https://www.otoki.com/pds/brandGoods/2604/eba26efcdc7c4a51b8c89450b3e4315f.png) |
| 안성탕면 | [농심](https://brand.nongshim.com/ansung/product/index) | [JPG](https://image.nongshim.com/non/pro/1766033907293.jpg) |
| 얼큰한 너구리 | [농심](https://brand.nongshim.com/neoguri/product/index) | [JPG](https://image.nongshim.com/non/pro/1797490167615.jpg) |

| 과자·음료 | 제품 페이지 | 원본 |
|---|---|---|
| 포카칩 | [오리온](https://www.orionworld.com/goods/view/27?goodsno=26) | [PNG](https://www.orionworld.com/upload/goods/8d31ecc8f226ad560892cf1e854e2cbf.png) |
| 허니버터칩 | [해태제과](https://www.ht.co.kr/product/list/detail?productId=63) | [제품 목록의 PNG](https://www.ht.co.kr/product/list) |
| 새우깡 | [농심](https://brand.nongshim.com/saewookkang/main/index) | [JPG](https://image.nongshim.com/non/pro/1594682430086.jpg) |
| 꼬북칩 | [오리온](https://www.orionworld.com/goods/view/27?goodsno=23) | [PNG](https://www.orionworld.com/upload/goods/65a1684a3425b34ed02112ca5e211836.png) |
| 코카콜라 | [코카콜라](https://www.coca-cola.com/kr/ko/brands/coca-cola/products) | [JPG](https://www.coca-cola.com/content/dam/onexp/kr/ko/home-images/brands/coca-cola-brand/kr_coca-cola_prod_coca-cola%20original%20taste%20250ml_750x750.jpg) |
| 펩시 제로슈거 라임 | [칠성몰](https://mall.lottechilsung.co.kr/product-detail?productNo=124101328) | [JPG](https://lottechilsung.cdn-nhncommerce.com/Mall-No-K7JL/migration/79723/product/351596288/22168_N_N_M.jpg) |
| 칠성사이다 | [롯데칠성음료](https://company.lottechilsung.co.kr/kor/brand/chilsungcider/contentsid/613/index.do) | [제품 사진](https://company.lottechilsung.co.kr/common/images/product_view0101_bh8.jpg) |
| 환타 오렌지 | [코카콜라](https://www.coca-cola.com/kr/ko/brands/fanta) | [PNG](https://www.coca-cola.com/content/dam/onexp/kr/ko/brands/fanta/2025-fanta-packshot-fanta-orange.png) |
