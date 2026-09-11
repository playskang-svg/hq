---
name: autoindex-gsc-permission-gap
description: autoindex 서비스계정은 isatips에만 권한이 있어 다른 사이트 구글 색인은 403이다. 로그의 google done은 거짓 성공
metadata: 
  node_type: memory
  type: project
  originSessionId: 1fc170d7-1598-4c9c-b375-3684f8b759c8
  modified: 2026-09-09T08:06:56.248Z
---

autoindex 서비스계정 `autoindex-sa@gen-lang-client-0203731890.iam.gserviceaccount.com`은 **`sc-domain:isatips.adbles.com` 한 곳에만 `siteOwner` 권한이 있다.** 2026-09-09 Indexing API 실측:

| 사이트 | 결과 |
|---|---|
| isatips.adbles.com | ✓ 200 |
| gajun.kr | ✗ 403 Failed to verify the URL ownership |
| pet.tipspedia.kr | ✗ 403 |
| cheonan.noluga.com | ✗ 403 |

**`data/<사이트>/register-*.json`의 `"google":"done"`을 믿으면 안 된다.** `scripts/gsc-register.mjs`의 `main()`은 속성 추가·sitemap 제출·색인 요청이 모두 실패해도 `console.warn`만 하고 exit 0으로 끝난다. `register.mjs`는 그 종료코드만 보고 done으로 적는다. gajun·petpedia의 09-09 기록이 done이지만 실제로는 한 건도 안 나갔다.

**Why:** 색인이 됐다고 착각하면 노출이 안 되는 원인을 콘텐츠 품질에서 엉뚱하게 찾게 된다.

**How to apply:**
- 구글 색인이 실제로 나갔는지는 로그 말고 Indexing API 응답코드로 확인한다. `webmasters/v3/sites`로 권한 목록을 먼저 뽑는 게 가장 빠르다.
- 새 사이트를 구글 색인에 넣으려면 [[google-account-psaksg]] 계정 서치콘솔에서 해당 속성에 위 서비스계정 주소를 **소유자**로 추가해야 한다. 이건 API로 안 되고 브라우저 수동 작업이다.
- IndexNow(Bing·Yandex·Seznam)는 구글 권한과 무관하게 전 사이트 동작한다. 구글이 막혀도 이건 돌린다.
- `BING_API_KEY`가 `.env`에 없어서 `bing-register.mjs`는 항상 exit 1로 실패한다. IndexNow가 Bing을 커버하므로 급하진 않다.

[[seo-skill-chain]]
