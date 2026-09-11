---
name: adbles-deploy-path
description: adbles.com은 main 머지로 배포되지 않는다. 도메인이 붙은 Vercel 프로젝트에 CLI로 직접 배포해야 반영된다
metadata: 
  node_type: memory
  type: project
  originSessionId: 9fbd9345-1f3c-4626-8e7e-d93cc7972336
  modified: 2026-09-09T02:51:21.522Z
---

adbles.com(퇴.기.사, `~/dev/adbles`, GitHub `psaksg-debug/teogisa`)은 **main에 머지해도 라이브에 반영되지 않는다.** 2026-09-09 확인.

Vercel 프로젝트가 두 개로 갈려 있다.

- GitHub 저장소는 `2222-5b61` 스코프 프로젝트에 연동 → main 머지 시 여기로 배포되지만 **도메인이 없다**
- **adbles.com 도메인은 `playskang-6383s-projects/teogisa`에 붙어 있고, 이 프로젝트는 GitHub 연동이 없다**

README와 `PROJECT_STRUCTURE.md`에는 "main에 머지되면 Vercel이 배포한다"고 적혀 있지만 사실과 다르다. 그 문서를 믿고 머지만 하면 라이브는 그대로다.

**How to apply:** 배포는 `~/dev/adbles`에서 `npx vercel --prod --yes`. 로컬 `.vercel/project.json`이 도메인 붙은 프로젝트를 가리키므로 이 경로에서 실행하면 맞게 나간다. 배포 후 `curl -s -o /dev/null -w '%{http_code}' https://adbles.com/posts/<slug>`로 확인할 것.

**Why:** 2026-09-07 이후 main 머지분이 이틀간 라이브에 없었다. 예약 발행(`scheduled-publish` 워크플로)도 같은 이유로 커밋만 하고 끝나던 것을, 2026-09-09에 워크플로 안에서 Vercel CLI로 직접 배포하도록 고쳤다(`VERCEL_TOKEN`·`VERCEL_ORG_ID`·`VERCEL_PROJECT_ID` 시크릿 사용).

근본 해결은 Vercel 대시보드에서 도메인 붙은 프로젝트에 GitHub 저장소를 연결하고 중복 연동을 끊는 것. 그전까지는 일반 머지 뒤 수동 배포가 필요하다.

관련: [[site-nicknames]]
