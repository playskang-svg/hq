---
name: nutrifit-deploy-and-automation
description: nutrifit.kr 배포 경로(wrangler 직접)와 쿠팡 가격 주간 자동 갱신 launchd 작업
metadata: 
  node_type: memory
  type: project
  originSessionId: 568cb60f-d199-4768-88d2-5c4f363efc4b
  modified: 2026-09-10T08:45:58.901Z
---

**nutrifit.kr** (`~/dev/Nutrifit`, GitHub `playskang-svg/nutrifit`)

애드센스 준비는 2026-09-09에 끝났다 — 정책 페이지 5종, 글 15편, 홈 사전렌더, 사이트 연결까지. 상세는 [[adsense-approval-checklist]]. 홈이 빈 문서로 나가던 원인은 [[workers-assets-hide-worker]]에 있다. 글을 쓸 때는 `CONTENT.md`의 분량·정책 페이지 규칙을 따른다.

배포는 **2026-09-10부터 `main` 머지 → GitHub Actions `deploy.yml`(`npm run deploy:auto`)** 이다. 사용자가 c5eba95로 워크플로를 넣었고 없던 `deploy:auto` 스크립트를 PR #5에서 채워 첫 성공을 확인했다. CI는 깨끗한 클론에서 빌드하므로 **`public/`에 커밋 안 된 파일(키 파일 등)은 배포 때 라이브에서 사라진다** — 로컬에만 두지 말 것. 로컬 `npx wrangler deploy`도 여전히 동작한다(아래 auto-sync가 이 경로).

소유권 확인 메타(구글 `k1EU9i…`·네이버 `4b6bda…`)는 `index.html` head에 있다. sitemap.xml·rss.xml·feed.xml은 `worker.ts`가 글 목록에서 동적 생성한다.

**쿠팡 가격 주간 자동 갱신** (2026-09-09 설치)

- 스크립트: `scripts/auto-sync.sh` — 재수집 → 안전장치 → 타입검사·빌드 → `auto/price-sync` 브랜치 커밋·PR → wrangler 배포 → 라이브 확인
- 스케줄: `~/Library/LaunchAgents/kr.nutrifit.price-sync.plist`, 매주 월요일 05:00
- 로그: `~/Library/Logs/nutrifit-price-sync.log`
- 수동 점검: `bash scripts/auto-sync.sh --dry` (수집·검증까지만, 약 5분)

안전장치 — 미커밋 변경이 있으면 시작 안 함, 상품 3건 초과 손실 또는 70건 초과 교체 시 데이터 되돌리고 중단, 타입검사·빌드 실패 시 중단.

가격은 `PRICE_COLLECTED_AT` 스냅샷이라 화면에 "수집일 기준"으로 표시된다. 갱신이 멈추면 표시가와 실제가가 조용히 벌어지는 것이 이 자동화의 이유다.

쿠팡 상품 매칭은 `scripts/sync-affiliate.mjs`가 결정하며 `tokens.json`(필수 토큰)·`deny.json`(제외어)·`alt.json`(대체 검색어)로 조정한다. 복합제가 대표 상품으로 뽑히면 `deny.json`에 성분명을 넣거나 `tokens.json`을 좁힌다.
