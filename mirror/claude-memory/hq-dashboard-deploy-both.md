---
name: hq-dashboard-deploy-both
description: 경영본부 대시보드는 Artifact와 hq.noluga.com 두 곳을 항상 같이 갱신한다 — 이 건에 한해 배포 승인을 매번 받지 않는다
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 030c4a7a-f543-4a42-9134-407809a48d4b
  modified: 2026-09-11T06:22:09.582Z
---

경영본부 대시보드(`~/dev/hq/hq-dashboard.html`)를 고치면 Artifact 재발행과 `npm run deploy`(adbles-hq-dashboard.playskang.workers.dev — hq.noluga.com은 2026-09-11 DNS 삭제, PIN 없이 열림)를 **한 묶음으로 실행한다.** 둘 다 그 전에 [[hq-pull-first]]대로 pull부터 한다. 2026-09-07에 사용자가 "지금 배포 + 앞으로도 자동"을 선택해 이 건에 대한 상시 승인을 준 것이다.

**Why:** 같은 HTML이 두 곳에 올라가는데 한쪽만 갱신하면 기기마다 다른 내용이 보인다. 실제로 발행본이 하루 뒤처져 있던 적이 있다. 그리고 갱신할 때마다 배포 승인을 묻는 왕복이 반복됐다.

**How to apply:** 이 상시 승인은 **경영본부 대시보드에만** 적용된다. `~/CLAUDE.md`의 "명시적 요청 없이 배포 금지"는 다른 모든 프로젝트에 그대로 살아 있으므로 adbles·이사팁스·일본여행 등의 배포는 종전대로 개별 승인을 받는다. 배포 후에는 workers.dev `/`를 `curl` 해서 요약판의 스캔 시각이 방금 것으로 바뀌었는지 확인한다. [[site-nicknames]]
