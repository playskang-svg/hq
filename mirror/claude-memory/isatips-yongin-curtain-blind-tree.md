---
name: isatips-yongin-curtain-blind-tree
description: 이사팁스에 용인시 3구·39행정동 커튼·블라인드 키워드 트리 43페이지 배포함 — 그런데 메인키워드 자체가 월 20~30 검색량(300 기준 미달). 다른 도시로 확장 보류
metadata: 
  node_type: memory
  type: project
  originSessionId: ef676aed-56fe-46a9-a47a-a651d5e80831
  modified: 2026-09-12T15:47:43.308Z
---

2026-09-12~13에 이사팁스(isatips.adbles.com)에 `curtain-blind-installation-cost`(커튼·블라인드 맞춤 설치 비용) 글을 기반으로 지역×키워드 트리를 만들어 배포했다. 구조는 `lib/yongin-keyword-tree.ts`(수지구 11·기흥구 15·처인구 5읍2면6동=39개 데이터, 행정구역명은 각 구청 공식 페이지로 교차 검증) + `lib/yongin-curtain-blind-articles.ts`(시1+구3+동39=43페이지 생성기, 수원시 패턴 그대로). PR #13, main 머지·배포·라이브 확인까지 완료.

**문제**: 다 만들고 나서 [[keyword-volume-floor-rule]]대로 `searchad.mjs volume`으로 실측했더니 메인키워드 `커튼블라인드설치비용`이 월 20건, `커튼블라인드설치`가 30건(둘 다 경쟁 높음)이었다. 사용자가 정한 최소 기준(월 300)에 크게 못 미친다. 용인·죽전동 같은 지역 변형 키워드도 전부 월 20건 수준이다. `goldkey`의 `topics.json` 설계 메모(2026-09-07)에 이미 "커튼·블라인드"는 이케아·쿠팡·오늘의집·커튼마스터 같은 쇼핑몰이 SERP를 독식하는 `weakInclude` 대상이라고 적혀 있었는데, 이 글은 goldkey 검증 경로를 거치지 않고 별도 세션이 키워드 조사 문서에서 바로 골라 발행한 것이었다.

**최종 결정 (2026-09-13, 사용자)**: "이미 작성했던 그대로 두고 앞으로 작성할 때 꼭 반영해줘" — 43페이지는 손대지 않고 그대로 둔다. 삭제·비공개 전환 안 함. 다만 **같은 주제로 다른 도시(수원·인천·천안 외 추가 지역) 확장은 하지 않는다.** 이 트리 아키텍처 자체(지역×키워드, 수원 패턴)는 재사용 가치가 있으니, 다음에 쓸 때는 반드시 goldkey로 먼저 검증된(월 300 이상·경쟁 가능) 주제에 얹는다.

**How to apply:** 이 43페이지를 다시 언급하거나 정리하자고 먼저 제안하지 않는다 — 이미 종결된 사안이다. 커튼·블라인드 관련 신규 확장(다른 지역 추가 등) 요청이 오면 낮은 검색량을 알리고 [[keyword-volume-floor-rule]] 절차(먼저 API 확인)를 적용한다.

관련: [[keyword-volume-floor-rule]], [[seo-skill-chain]], [[site-nicknames]]
