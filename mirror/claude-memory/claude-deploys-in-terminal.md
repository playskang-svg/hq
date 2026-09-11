---
name: claude-deploys-in-terminal
description: Claude Code 터미널 세션에서는 배포까지 Claude가 직접 한다 — 안티그래비티로 넘기지 말 것
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 568cb60f-d199-4768-88d2-5c4f363efc4b
  modified: 2026-09-09T05:05:36.084Z
---

Claude Code를 터미널로 열었을 때는 **커밋·푸시·배포까지 Claude가 직접 실행한다.** 안티그래비티 인계문으로 넘기지 않는다.

**Why:** `~/dev/CLAUDE.md` §1의 역할 분담(클로드=디자인·콘텐츠, 안티그래비티=커밋·배포)은 안티그래비티가 따로 붙어 있을 때의 이야기다. 사용자가 터미널로 들어온 것 자체가 "여기서 끝까지 처리하라"는 뜻이다. 인계문만 내밀면 사용자가 창을 옮겨 다시 지시해야 해서 왕복이 늘어난다.

**How to apply:** 작업을 마치면 검증 → 커밋 → 푸시 → 배포 → 라이브 확인까지 한 번에 끝내고 결과만 보고한다. 인계문은 사용자가 명시적으로 요청할 때만 쓴다.

여전히 유효한 것:
- `main` 직접 푸시는 피하고 브랜치·PR을 경유한다 (머지까지 Claude가 해도 된다)
- 배포 전 타입검사·빌드를 돌리고, 배포 후 라이브 응답을 실제로 확인한다
- 되돌리기 어려운 작업은 진행 상황을 먼저 알린다

nutrifit은 GitHub Actions가 없어 `npx wrangler deploy`로 직접 나간다 ([[nutrifit-deploy-and-automation]] 참고).
