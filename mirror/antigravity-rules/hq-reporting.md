---
description: 애드블스 경영본부(HQ 대시보드) 보고 자동화 지침
---

# 경영본부(HQ 대시보드) 보고 지침

애드블스 경영본부(HQ 대시보드)에 보고할 내용이 생기면 `/Users/sgk/dev/hq/antigravity-hq-updates.json` 파일을 읽고, 기존 배열 끝에 아래 4가지 타입 중 맞는 형식으로 항목을 추가한다.
(주의: 기존 항목은 절대 지우거나 덮어쓰지 말고 append할 것. 예전 경로 `biz/경영본부/`는 쓰지 않는다.)

할일·못한 일은 JSON이 아니라 `/Users/sgk/dev/hq/TODO.md`에 한 줄로 적는다 (`- [ ] 9/20 #site 내용 @Antigravity`). 끝내면 `[x]`, 미루면 `[>]`로 바꾼다. 형식은 그 파일 머리말을 따른다.

## 보고 대상 이벤트
- 배포 완료 시
- 중요 이슈 발견 시
- 상태 변경 시 (보류 → 진행 등)

## division 종류
- `rev` : 온라인수익화
- `site` : 사이트제작
- `con` : 콘텐츠개발
- `mkt` : 마케팅
- `log` : 재경물류

## 4가지 보고 형식
1. **일반 보고**:
   ```json
   {"type":"log","division":"rev","date":"2026-09-06","text":"내용","important":false}
   ```
2. **할일/이슈**:
   ```json
   {"type":"directive","title":"제목","division":"site","assignee":"Antigravity","due":"9/20"}
   ```
3. **사이트 상태 변경**:
   ```json
   {"type":"site_note","domain":"japan.noluga.com","note":"내용","lastUpdated":"2026-09-06"}
   ```
4. **프로젝트 상태 변경**:
   ```json
   {"type":"dev_project_note","folder":"japantravelsite","note":"내용","lastUpdated":"2026-09-06"}
   ```
