---
name: fleet-automation
description: 12개 사이트 자동화의 정본은 playskang-svg/adbles-agents 저장소. 워크플로는 템플릿에서 생성되므로 사이트 저장소에서 고치지 말 것
metadata: 
  node_type: memory
  type: project
  originSessionId: 8ae8d31a-36ce-45ab-b6ad-b44419058b8f
  modified: 2026-09-10T05:25:18.599Z
---

2026-09-10 구축. 12개 사이트의 SEO·키워드·포스팅·링크·관리 에이전트를 GitHub Actions로 상시 가동한다.

**정본은 `playskang-svg/adbles-agents` (private).** 각 사이트 저장소의 `.github/workflows/agents-*.yml` 은
템플릿에서 생성된 사본이라 거기서 고치면 다음 `sync` 에 덮어써진다.

- 사이트별 특성화(페르소나·금지어·제휴망·캐던스)는 `fleet/profiles/<key>.json`
- 배치: `node scripts/deploy-fleet.mjs sync` → `push`. push 는 **worktree 방식**이다 — 작업 트리에서
  pull --rebase --autostash 하면 남의 미커밋 변경이 stash 에 갇힌다(2026-09-10 세 저장소에서 실제로 겪음)
- 흐름: Actions 가 글감 대기열(.fleet/queue) → 맥 claude 또는 Codespace Copilot(`fleet` 에이전트)이 집필해
  재고(.fleet/inventory, 패치) → `agents-release` 가 하루 2~3번 한 편씩 방출·배포. API 키 없이 돈다
- Codespace 운영관: `.github/agents/fleet.agent.md` + 심사관 `fleet-reviewer`. `scripts/render-codespace.mjs`
- 신규 에이전트 `linkfix`(링크·구조 무결성)와 `sitemgr`(관리 에이전트)는 이 저장소가 원본이고
  `~/dev/Agent/` 에 심볼릭 링크가 걸려 있다. 나머지 6종은 `~/dev/Agent` 가 원본이라
  `deploy-fleet.mjs pull-agents` 로 끌어온다.

**멈추는 법** — 완전 무인 발행이라 이게 제일 중요하다.
```
gh variable set AGENTS_ENABLED      -R <저장소> -b false   # 그 사이트 전부
gh variable set AUTOPUBLISH_ENABLED -R <저장소> -b false   # 발행만
```

관리 에이전트가 각 저장소 이슈 「🤖 자동화 상태」 한 장을 매일 갱신하고,
중앙 저장소에 「🛰 함대 상태판」 을 만든다.

**같은 저장소를 다른 Claude 세션(claude.ai/code)도 만진다.** 2026-09-10 에 그 세션이 템플릿을 손으로
재배치하고 중앙에 PR(#3 linkmgr 링크 0건 버그 수정)을 올렸다. 푸시 전에 원격을 먼저 보고, 덮어쓰기 전에 비교할 것.

관련: [[batterycall-history-split]] · [[fleet-missing-credentials]] · [[seo-skill-chain]] · [[site-nicknames]]
