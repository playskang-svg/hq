---
name: autoindex-gsc-permission-gap
description: autoindex 서비스계정은 isatips에만 권한이 있어 다른 사이트 구글 색인은 403이다. 로그의 google done은 거짓 성공
metadata: 
  node_type: memory
  type: project
  originSessionId: 1fc170d7-1598-4c9c-b375-3684f8b759c8
  modified: 2026-09-11T18:03:47.796Z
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

**2026-09-12 추가 발견 — `gsc-register.mjs` 자체에 엔드포인트 버그가 있었다.** `/sites`·`/sitemaps` 호출을 `searchconsole.googleapis.com/v1`로 하고 있었는데 이 호스트엔 그 경로가 없다([[gsc-api-two-versions]]). 그래서 지금까지 이 스크립트가 낸 sitemap 제출·속성 등록은 전부 404로 조용히 실패했고, `"google":"done"` 기록은 더더욱 못 믿을 신호였다. `www.googleapis.com/webmasters/v3/...`로 3곳(ensureProperty 2곳, submitSitemap 1곳) 고쳐서 이제 404는 안 난다 — 대신 진짜 권한 문제(403)가 드러난다. bizhelp.kr로 재검증: 이 사이트도 서비스계정 권한이 없다(403) — isatips 외 전부 막혀 있다는 위 표가 지금도 유효하다.

**bizhelp.kr rss.xml이 서치콘솔에서 "가져올 수 없음"으로 뜨는 것**은 이 403과 같은 원인이다. rss.xml 파일 자체는 정상(200, 유효한 RSS 2.0, Googlebot UA로도 200) — 서치콘솔 UI에서 사용자가 직접 제출했지만 서비스계정이 없어 자동 재제출로 상태를 되살릴 수 없다. sitemap.xml은 이미 "성공"(24페이지 발견)이라 색인 자체는 정상 진행 중이니 rss.xml은 급하지 않다.

[[seo-skill-chain]]
