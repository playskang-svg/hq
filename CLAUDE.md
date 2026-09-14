# 경영본부 (hq)

애드블스 전체 작업을 한곳에서 관찰하는 저장소. `~/dev` 최상위에 있어 모든 프로젝트 파일을 직접 읽을 수 있고, 결과는 GitHub 비공개 저장소(`playskang-svg/hq`)와 `adbles-hq-dashboard.playskang.workers.dev`에 남아 맥이 꺼져 있어도 폰에서 볼 수 있다.

`AGENTS.md`는 이 파일의 링크다. 안티그래비티·Codex도 같은 규칙을 본다.

## 파일

| 파일 | 누가 쓰나 | 내용 |
|---|---|---|
| `TODO.md` | 사람·모든 에이전트 | 할일 정본. 진척률·이월이 여기서 나온다 |
| `antigravity-hq-updates.json` | 안티그래비티 | 보고 대기열 — `ANTIGRAVITY_HQ_SYNC.md` 참고 |
| `hq-dashboard.html` | Claude | 전체 대시보드 (`/dashboard`, Artifact와 같은 HTML) |
| `links.html` | Claude | 전체 사이트 바로가기 (`/links`) |
| `worker.js` | Claude | workers.dev 공개 화면 — `/` 요약판, `/dashboard`, `/links` |
| `scripts/scan.mjs` | — | 스캔. 아래 생성물을 만든다 |
| `.github/workflows/hq-agent.yml` | GitHub Actions | 6시간마다 GitHub API 스캔 → 커밋 → Worker 배포 |
| `.github/agents/hq-manager.agent.md` | GitHub Copilot | GitHub 웹에서 대화하고 HQ 업무를 수행하는 `애드블스 경영비서` |
| `STATUS.md` · `status.json` · `summary.html` | **생성물** | 직접 고치지 않는다 |
| `mirror/` | **생성물** | Claude·Codex 메모리, 안티그래비티 규칙 사본 (토큰 패턴 가림) |

## 명령

```bash
npm run scan     # 생성만
npm run deploy   # pull → 스캔 → workers.dev 배포
npm run sync     # pull → 스캔(--fetch) → 커밋 → 푸시 → 배포
node scripts/scan.mjs --github  # GitHub API 기반 스캔(Actions용)
```

## GitHub 내장 에이전트

- `HQ management agent`가 매일 6시간 간격(`:17`)으로 실행되며 Actions 화면에서 수동 실행도 가능하다.
- GitHub 웹의 `https://github.com/copilot/agents`에서 `hq` 저장소와 `애드블스 경영비서`를 선택해 대화할 수 있다. 사용자의 명시적 선택으로만 실행한다.
- 기본 `GITHUB_TOKEN`으로 현재 저장소와 공개 저장소를 읽는다. 모든 비공개 저장소를 최신화하려면 읽기 전용 fine-grained PAT를 `HQ_AGENT_TOKEN` 저장소 시크릿으로 등록한다.
- `CLOUDFLARE_API_TOKEN`·`CLOUDFLARE_ACCOUNT_ID` 시크릿이 있으면 스냅샷 커밋 후 workers.dev도 배포한다. 없으면 GitHub의 현황 파일만 갱신한다.
- 제한된 토큰으로 보이지 않는 기존 프로젝트는 삭제하지 않고 이전 스냅샷으로 남기며 `GitHub API 접근 없음`으로 표시한다.

## 규칙

- **⚠️ 손대기 전에 pull부터**: 사장님이 GitHub 저장소(폰 앱 포함)에서 직접 고친다. 스캔·편집·Artifact 재발행·배포 어느 것보다 먼저 `git pull --rebase --autostash`로 원격을 받는다. 충돌하면 원격(사장님 수정)을 우선하고, 로컬 변경을 덮기 전에 알린다. `npm run sync`·`npm run deploy`는 pull을 먼저 한다.
- **대시보드 배포는 상시 승인**: `hq-dashboard.html`을 고치면 Artifact 재발행과 `npm run deploy`를 한 묶음으로 한다. 이 승인은 hq에만 해당한다.
- **main 직접 커밋**: 이 저장소는 스냅샷 저장소라 `npm run sync`가 main에 바로 푸시한다. 전역 규칙의 "main 직접 푸시 금지"는 이 저장소에만 예외다.
- **접속 방식**: 별도 로그인이나 PIN 없이 workers.dev 주소에서 바로 연다.
- **읽기 전용 관찰**: 스캔은 다른 저장소를 읽기만 한다(`git --no-optional-locks`). 다른 저장소의 미커밋 변경을 여기서 커밋하지 않는다.
- ChatGPT 앱의 저장된 메모리는 OpenAI 서버에만 있어 스캔할 수 없다. 옮기려면 ChatGPT 설정에서 내보낸 내용을 `notes/`에 넣는다.
