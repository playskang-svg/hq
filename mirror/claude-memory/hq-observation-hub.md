---
name: hq-observation-hub
description: "경영본부 정본은 ~/dev/hq(GitHub 비공개 playskang-svg/hq) — TODO.md 할일, npm run scan으로 전 저장소·메모리 스냅샷, hq.noluga.com 첫 화면이 요약판"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4ce5d403-02f5-481d-8b9c-07f942dbf32d
  modified: 2026-09-11T00:08:51.518Z
---

2026-09-11에 경영본부를 `~/dev/hq` 한 곳으로 모으고 비공개 GitHub 저장소 `playskang-svg/hq`에 올렸다. 옛 `~/dev/biz/경영본부`는 사본이라 쓰지 않는다(MOVED.md 남김). 안티그래비티 보고 규칙 `~/.gemini/config/rules/hq-reporting.md`도 hq 경로로 바꿨다 — 그 전엔 존재하지 않는 `/Users/sgk/biz/…`를 가리키고 있었다.

사용자 요구: 로컬 작업과 git을 연동해 **모든 작업을 관찰**하고, 메모리뿐 아니라 파일 전체를 읽어 갱신하며, **맥이 꺼져도 폰에서 확인**할 수 있을 것. 할일·못한 일은 **앞장에서 진척률(원형·진행바)과 이월 목록**으로 한 번에 볼 것.

- 할일 정본은 `TODO.md` (`[ ]` 대기 `[~]` 진행 `[x]` 완료 `[>]` 넘김 `[-]` 취소, 기한 지난 미완료는 자동 이월). 대시보드 안의 작업지시·일정은 브라우저 localStorage라 git에 안 남는다 — 새 할일은 TODO.md에 쓴다.
- `npm run scan` → `STATUS.md`(GitHub 앱 오프라인 열람) · `summary.html`(hq.noluga.com `/`) · `mirror/`(Claude·Codex 메모리, 안티그래비티 규칙). `npm run sync`는 pull→스캔→커밋→main 푸시→배포. 이 저장소만 main 직접 푸시 예외.
- 기존 대시보드는 `/dashboard`로 옮겼다. PIN·세션 토큰은 Worker 시크릿 `HQ_PIN`·`HQ_AUTH_TOKEN`.
- ChatGPT 앱 메모리는 OpenAI 서버에만 있어 스캔 불가. Codex 메모리(`~/.codex/memories`)는 로컬이라 포함.

**How to apply:** 경영본부·할일·진척 이야기가 나오면 `~/dev/hq/TODO.md`와 `STATUS.md`부터 본다. 대시보드 HTML을 고치면 [[hq-dashboard-deploy-both]] 규칙대로 Artifact와 배포를 같이 한다. 약칭은 [[site-nicknames]].
