---
name: firebase-autodeploy-autopub-f
description: "파이어베이스 자동배포" = autopub_f 스킬. GitHub 머지 → Firebase Hosting 배포. Cloudflare 계열과 섞지 않는다
metadata:
  type: project
---

사용자는 Firebase Hosting 배포를 **"파이어베이스 자동배포"** (영문 **"Firebase auto-deploy"**)라고 부른다 (2026-09-10 직접 지정). 이 말이 나오면 `autopub_f` 스킬(`~/dev/skill/autopub_f/SKILL.md`)을 쓴다.

- 흐름: GitHub(브랜치→PR→main 머지) → Actions 가 pnpm 빌드 → Firebase Hosting 라이브 배포. 워크플로 원형은 `travelpromotion/.github/workflows/firebase-hosting-merge.yml`
- 저장소마다 한 번: `FIREBASE_SERVICE_ACCOUNT_<프로젝트ID>` 시크릿. Claude 가 `scripts/github-sa.cjs <project> <owner/repo>` 로 비대화형 등록한다(firebase login·gh 인증 사용, 브라우저 불필요). 없으면 워크플로는 빌드만 하고 배포를 건너뛴다
- Cloudflare DNS 토큰은 맥 키체인 `cloudflare-dns-token` 에 있다(2026-09-11 등록, Zone DNS 편집). `firebase-domain.mjs` 가 자동으로 읽는다. 사용자에게 "pbpaste 로 넣으라"고 안내할 땐 명령을 먼저 붙여두고 토큰을 나중에 복사하게 해야 한다 — 거꾸로 하면 명령어가 토큰으로 저장된다
- 도메인: `scripts/firebase-domain.mjs` 가 Firebase Hosting API 로 커스텀 도메인 등록. 서브도메인은 `CNAME → <site>.web.app` + `_acme-challenge` TXT, **DNS only**. 서비스계정 없으면 `firebase login` 계정으로 인증, `--status` 로 넣을 레코드 확인
- Claude 의 Cloudflare 권한은 DNS 읽기뿐 — 레코드 추가는 사용자가 대시보드에서 하거나 `CLOUDFLARE_DNS_TOKEN` 을 줘야 한다
- **Why:** 사용자가 Cloudflare 자동배포(autopub·ship·publish)와 Firebase 배포를 분리하라고 지시했다. 한 사이트에 두 경로가 있으면 어느 쪽이 라이브인지 모르게 된다.
- 첫 적용 사이트: travelpromotion.tipspedia.kr (`~/dev/travelpromotion`, `playskang-svg/travelpromotion`). travelpromotion 저장소 PR #2 에서 워크플로의 DNS 자동연결 단계는 뺐다 — 도메인은 한 번 연결하면 유지된다.

관련: [[deploy-completion-report]] · [[claude-deploys-in-terminal]] · [[site-nicknames]]
