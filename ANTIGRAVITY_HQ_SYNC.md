# 애드블스 경영본부 — 안티그래비티 연동 가이드

이 폴더(`/Users/sgk/dev/hq/`, GitHub 비공개 저장소 `playskang-svg/hq`)는 애드블스 전체 사업 현황을 관리하는 "본사" 대시보드(hq.noluga.com, Claude Artifact)와 연결된 공유 공간입니다. 예전 위치 `biz/경영본부/`는 더 이상 쓰지 않습니다.

## 할일 — TODO.md

할일·못한 일은 이 폴더의 `TODO.md`에 한 줄씩 적습니다. 형식은 파일 머리말에 있습니다(`- [ ] 9/16 #site 내용 @담당`). 끝낸 일은 지우지 말고 `[x]`로 바꾸고, 다음으로 미룰 일은 `[>]`로 바꿉니다. `npm run scan`이 이 파일을 읽어 hq.noluga.com 첫 화면(요약판)의 진척률·이월 목록을 만듭니다.

## 어떻게 동작하나

- **코드 작업**: 안티그래비티가 dev/ 폴더의 각 프로젝트(adbles, isatipsadbles, battery, japantravelsite 등)에서 하는 커밋은 별도 조치 없이도 주기적으로 자동 스캔되어 HQ 대시보드 "안티그래비티" 탭에 반영됩니다.
- **그 외 보고사항**: 커밋 로그만으로는 안 드러나는 내용(사업적 판단, 배포 완료 보고, 발견한 문제, 상태 변경 등)은 이 폴더의 `antigravity-hq-updates.json`에 기록하면 몇 시간 안에 HQ 대시보드에 자동 반영됩니다.

## antigravity-hq-updates.json 쓰는 법

- 파일은 JSON 배열입니다. **기존 내용을 읽고, 배열 맨 뒤에 새 항목을 추가**하세요. 다른 항목을 지우거나 덮어쓰지 마세요.
- 각 항목은 아래 4가지 타입 중 하나입니다.

```json
[
  { "type": "log", "division": "rev", "date": "2026-09-06", "text": "무엇을 했는지 한두 문장", "important": false },
  { "type": "directive", "title": "해야 할 일 제목", "division": "site", "assignee": "Antigravity", "due": "9/20" },
  { "type": "site_note", "domain": "japan.noluga.com", "note": "이 사이트에 대한 최신 메모", "lastUpdated": "2026-09-06" },
  { "type": "dev_project_note", "folder": "japantravelsite", "note": "이 프로젝트에 대한 최신 메모", "lastUpdated": "2026-09-06" }
]
```

- `division`은 `rev`(온라인 수익화) / `site`(사이트 제작) / `con`(콘텐츠개발) / `mkt`(마케팅) / `log`(재경물류) 중 하나이거나, 모르면 비워도 됩니다.
- `date`/`lastUpdated`는 `YYYY-MM-DD` 형식.
- 언제 쓰면 되나: 배포를 완료했을 때, 중요한 문제를 발견했을 때, 프로젝트 상태가 바뀌었을 때(보류→진행 등), 회장님이 알아야 할 결정을 내렸을 때.

## 처리 방식

경영본부(Claude, Cowork 세션)가 몇 시간마다 이 파일을 읽어서 HQ 대시보드에 반영하고, 처리된 항목은 `antigravity-hq-updates-archive.json`으로 옮기고 이 파일은 다시 빈 배열로 비웁니다. 그러니 매번 새로 쓰기 전에 파일이 비어있어도 정상입니다 — 이미 처리됐다는 뜻입니다.

## 웹 상시 접속 대시보드 (Cloudflare Workers)

- **공식 웹 주소**: https://hq.noluga.com (또는 https://adbles-hq-dashboard.playskang.workers.dev)
- **보안 PIN**: 저장소에 두지 않는다. Worker 시크릿 `HQ_PIN`·`HQ_AUTH_TOKEN`에 있다 (로그인 시 30일간 세션 유지). 바꿀 때는 `npx wrangler secret put HQ_PIN`.
- **화면**: `/` 요약판(할일 진척·이월·저장소 상태) · `/dashboard` 전체 대시보드 · `/status.md` 원문
- **검색엔진 색인 차단** (2026-09-07 적용): 모든 응답에 `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex`, 로그인 페이지 `<head>`에 `<meta name="robots" content="noindex,...">`, `/robots.txt`는 `Allow: /`.
  robots.txt로 크롤링을 막지 않는 이유가 두 가지다. (1) 크롤러가 본문을 못 읽으면 noindex를 못 봐서 결과에 URL만 남을 수 있다. (2) noluga.com 존에 Cloudflare 관리형 robots.txt가 켜져 있어 워커 응답 앞에 `User-agent: * / Allow: /`가 자동으로 붙는데, 여기에 `Disallow: /`를 더하면 같은 그룹 안에서 규칙이 충돌한다. 이 설정은 hq.noluga.com에만 적용되며 noluga.com·japan.noluga.com에는 영향이 없다.
- **수동 재배포** (스캔 후 배포):
  ```bash
  cd /Users/sgk/dev/hq && npm run deploy
  ```
- **스캔·커밋·푸시·배포 한 번에**:
  ```bash
  cd /Users/sgk/dev/hq && npm run sync
  ```
- **자동 감시 재배포(Watcher)**:
  `hq-dashboard.html` 파일이 변경될 때마다 자동 재배포를 수행하려면:
  ```bash
  cd /Users/sgk/dev/hq && npm run watch
  ```
