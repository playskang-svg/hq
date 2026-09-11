---
name: petpedia-deploy-path
description: 펫피디아(pet.tipspedia.kr) 배포 경로 — 폴더명은 pet.tipspidia 오타, 도메인은 tipspedia
metadata:
  type: project
---

펫피디아는 `~/dev/pet.tipspidia` (폴더명에 오타 — 도메인은 `pet.tipspedia.kr`)에서 개발한다.
Google AI Studio에서 뽑은 Vite + React 정적 SPA이고, git 저장소가 아니다.

배포는 `npx wrangler deploy` 직접 배포(Worker 이름 `pet-tipspedia`, `worker.ts` + `assets` 바인딩).
GitHub Actions 경로가 없으므로 [[claude-deploys-in-terminal]]에 따라 터미널에서 바로 배포한다 — `ship` 스킬은 쓰지 않는다.

**Why:** 폴더명과 도메인 철자가 달라 `tipspidia`로 도메인을 찾으면 존재하지 않는다. Cloudflare 존은 `tipspedia.kr`이다.

**How to apply:** 사이트 약칭은 `펫피디아`이고 [[site-nicknames]]와 rankcheck `sites.json`의 키는 `petpedia`다.
