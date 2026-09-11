---
name: local-sync-term
description: "로컬 최신반영작업" = ~/dev 전 저장소를 git 원격과 동기화(pull). 남의 미커밋 작업을 지키는 절차
metadata:
  type: feedback
---

사용자는 **"로컬 최신반영작업"** 이라고 하면 깃과 로컬 동기화를 뜻한다 (2026-09-11 직접 정의).

**How to apply:**
1. `~/dev/*/` 중 `.git` 있는 저장소를 전부 `git fetch` 하고 ahead/behind/미커밋 수를 표로 본다
2. 뒤처진 곳은 `git pull --ff-only` — 로컬 미커밋 변경을 덮어써야 하면 git 이 알아서 멈추므로 남의 작업이 안전하다
3. 막힌 저장소는 로컬 변경을 원격 최신본과 비교해서, 로컬에만 있는 내용을 패치로 백업(scratchpad) → 그 파일만 되돌리고 pull → 로컬 고유 변경을 새 버전 위에 다시 적용. 커밋은 하지 않는다 (원래 그 세션의 작업)
4. 올리지 않은 로컬 커밋(ahead)이 있으면 푸시하지 말고 보고한다 — main 직접 푸시 금지
5. 결과는 저장소별 한 줄 표로 짧게 보고

**Why:** 여러 세션·도구(Claude·Antigravity·Codex·Codespace)가 같은 저장소를 만져 로컬이 자주 뒤처진다. `stash`/`reset` 으로 밀면 남의 진행 중 작업이 날아간다.

예외: `batterycall` 은 로컬·원격 이력이 달라 upstream 이 없다 — pull 금지 ([[batterycall-history-split]]). `keyword`·`newsiteplan` 도 upstream 없음.

관련: [[deploy-completion-report]]
