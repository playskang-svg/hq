---
name: hq-pull-first
description: "[중요] 경영본부(~/dev/hq)는 사용자가 GitHub 저장소에서 직접 고친다 — 로컬에서 손대기 전에 반드시 git pull로 먼저 최신화"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 030c4a7a-f543-4a42-9134-407809a48d4b
  modified: 2026-09-11T06:21:48.152Z
---

**중요.** 경영본부(`~/dev/hq`, 원격 `playskang-svg/hq`)는 사용자가 GitHub 저장소에서 바로 수정한다(폰 GitHub 앱 등). 로컬 세션이 hq에 연결되면 **스캔·편집·Artifact 재발행·배포 어느 것보다 먼저** `git -C ~/dev/hq pull --rebase --autostash`로 원격 변경을 받아온다. 2026-09-11 사용자가 "반드시", "중요사항으로 저장"이라고 직접 지시했다.

**Why:** hq는 로컬 파일을 그대로 workers.dev와 Artifact에 올린다. pull 없이 올리면 사용자가 GitHub에서 고친 TODO.md·대시보드 내용을 옛 로컬본으로 덮어써 조용히 되돌린다. `npm run sync`는 pull을 먼저 하지만 `npm run deploy`, 대시보드 편집, Artifact 재발행은 pull을 거치지 않는다.

**How to apply:** "경영보드", "경영본부", "HQ", 할일·진척 이야기가 나오면 첫 명령이 pull이다. pull이 충돌하면 사용자가 원격에서 고친 쪽을 우선하고, 로컬 변경을 덮어쓰기 전에 사용자에게 알린다. 자리를 뜨기 전에는 commit·push까지 마친다. 관련: [[hq-observation-hub]], [[hq-dashboard-deploy-both]], [[local-sync-term]]
