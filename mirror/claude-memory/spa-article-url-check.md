---
name: spa-article-url-check
description: SPA 사이트는 SEO 작업 전에 글 주소로 직접 들어가 그 글이 뜨는지부터 본다 — 선물저널은 49편이 전부 홈으로 떴다
metadata: 
  node_type: memory
  type: project
  originSessionId: 1f0f55c2-f9fa-4b62-b2f9-88149dac4756
  modified: 2026-09-12T16:13:25.440Z
---

2026-09-13 선물저널(present.tipspedia.kr, AI Studio로 만든 React SPA)에서 발견: 앱이 주소를 전혀 읽지 않아 `/article/<slug>`로 들어와도 홈 화면이 떴다. sitemap의 글 49편 전부가 크롤러 눈에는 "홈과 같은 제목·같은 canonical(홈)" 페이지였다 — 어떤 글도 순위에 오를 수 없는 상태로 몇 주 동안 글만 쌓이고 색인 요청이 나갔다. curl은 200이라 겉으로는 멀쩡해 보였다.

고친 방식(커밋 714f515): 주소 ↔ 선택된 글 동기화(pushState·popstate), 글마다 title·description·canonical·og 교체, 빌드 뒤 `scripts/prerender.ts`가 글마다 `dist/article/<slug>.html`을 만들어 JS 없이 읽는 네이버 크롤러에도 본문·링크·구조화 데이터를 준다. firebase `cleanUrls: true`로 연결. 새 글은 `src/data/articles.ts`에만 넣으면 사전렌더에 자동 포함된다(sitemap은 따로 갱신).

**Why:** 200 응답과 sitemap 등록만으로는 "그 주소가 그 글을 보여주는지"를 알 수 없다. 이걸 놓치면 키워드 조사·글쓰기·색인 요청이 전부 헛수고가 된다.

**How to apply:** AI Studio 등으로 만든 SPA 사이트에 글을 발행하거나 SEO 작업을 하기 전에, 헤드리스 브라우저로 글 주소에 직접 들어가 `document.title`·`h1`·canonical이 그 글 것인지, `curl`(JS 없음)로 받은 원본 HTML에 글 제목이 있는지 확인한다. travelcoupon처럼 react-router를 쓰는 사이트는 라우팅은 되지만 원본 HTML은 빈 껍데기일 수 있으니 두 번째 확인은 똑같이 필요하다.

관련: [[seo-skill-chain]], [[keyword-volume-floor-rule]]
