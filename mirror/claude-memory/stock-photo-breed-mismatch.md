---
name: stock-photo-breed-mismatch
description: AI Studio 생성 사이트의 언스플래시 사진은 품종·대상이 어긋나 있으니 눈으로 검증할 것
metadata:
  type: feedback
---

Google AI Studio가 만들어 준 사이트의 이미지 URL은 **대상과 일치하지 않는 경우가 많다.**
펫피디아(2026-09-09)에서 24종 중 19종이 틀렸다 — 말티즈 자리에 코기, 코기 자리에 퍼그, 아메리칸 숏헤어 자리에 강아지 사진.

**Why:** 생성 모델이 언스플래시 photo-id를 그럴듯하게 지어내기 때문이다. URL은 200으로 응답하므로 링크 검사로는 걸러지지 않는다. 품종 백과·상품 비교처럼 사진이 곧 정보인 사이트에서는 신뢰를 무너뜨리고 애드센스 심사에서도 불리하다.

**How to apply:** 이미지가 정보인 사이트를 넘겨받으면 먼저 검증한다.
1. 전체 이미지를 라벨과 함께 한 장의 contact sheet HTML로 만든다
2. `Google Chrome --headless --screenshot`으로 렌더 후 눈으로 확인 (rule 6 위반 아님 — 헤드리스는 백그라운드)
3. Unsplash MCP `search_photos`로 다시 찾되, **검색 순위를 믿지 말고** `description`에 품종명이 명시된 것을 고른 뒤 다시 눈으로 확인한다

관련: [[petpedia-deploy-path]]
