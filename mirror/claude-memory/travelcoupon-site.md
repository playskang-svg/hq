---
name: travelcoupon-site
description: "쿠폰팁스피디아(travelcoupon.tipspedia.kr, 트래블쿠폰) — git 저장소 아님·wrangler 직접 배포, 워커 사전렌더, 출처 없는 쿠폰 카드는 hiddenReason으로 숨김, 여행꿀팁(/tips)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 0433b9e7-ca38-4001-9571-63658b317fc7
  modified: 2026-09-12T22:46:39.488Z
---

`~/dev/Tipspidea/travelcoupon`. AI Studio로 만든 Vite+React SPA를 Cloudflare Worker(`travelcoupon-tipspedia`)에 얹은 사이트. **git 저장소가 아니다** — 커밋·PR 없이 `npm run build && npx wrangler deploy`로 직접 나간다.

2026-09-13 정리한 것:
- **빈 셸 문제**: 모든 URL이 크롤러에게 61자였고, 워커가 `/sitemap.xml`을 홈 1개짜리로 하드코딩해 `public/sitemap.xml`을 가리고 있었다. `worker.ts`의 `pageFor()`가 `/`·`/tips`·`/tips/*`·`/blog`·`/blog/*`의 제목·설명·본문을 index.html에 채워 보내고, 사이트맵도 글 데이터에서 만든다. 새 글 경로를 만들면 `pageFor()`에도 넣어야 한다.
- **쿠폰 카드 15장 숨김**(사용자 선택): 카드 내용과 다른 특정 호텔·입장권 페이지로 연결되거나(예: "트립닷컴 항공권 3만원" → 오사카 호텔), 코드 출처가 없었다. `couponsData.ts`의 `hiddenReason`을 지우면 되살아난다. 노출 중인 건 부킹닷컴 Genius·쿠팡 일본 유심칩·돈키호테 공식 사이트 3장뿐.
- 죽은 링크 교체: 도시락eSIM(404) → 쿠팡 파트너스 유심칩, japan-coupon.com(도메인 소멸) → donki-global.com.
- **여행꿀팁 `/tips`**: `src/data/tipsData.ts`. goldkey 스코프 `travelcoupon-tips`(일본 전용 정보는 japan.noluga.com 영역이라 제외). 본문에 끼우는 할인은 링크 목적지가 카드 내용과 일치하는 것만.
- 기존 "여행 정보" 메뉴는 "예약 가이드"(`/blog`)로 이름을 바꿨다.

**Why:** tipspedia.kr 애드센스 심사(9/14 예정)에 이 서브도메인이 딸려 있다 — [[adsense-approval-checklist]]. 출처 없는 할인코드와 빈 문서는 심사·기만광고 위험이다.

**How to apply:** 쿠폰 카드를 새로 올리거나 되살릴 때는 링크 최종 목적지(3ha.in은 Location 헤더)를 확인하고, 코드는 출처가 있을 때만 쓴다. 여행할인백과(travelpromotion)의 `src/data/travelTips.ts`가 꿀팁 목록을 따라가니 글을 추가하면 같이 고친다. 약칭은 [[site-nicknames]].
