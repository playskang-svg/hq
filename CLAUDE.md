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
| `worker.js` | Claude | workers.dev 공개 화면 — `/` 대표페이지, `/dashboard`, `/links` |
| `server.mjs` · `render.yaml` | Claude | Render 웹서비스(`adbles-hq`). 같은 경로를 Basic 인증 뒤에서 제공 |
| `scripts/render-summary.mjs` | Claude | 대표페이지 렌더러 — 차트·표·클릭 상세 |
| `scripts/extract-seed.mjs` | Claude | `hq-dashboard.html`의 `defaultData()`에서 사업부·사이트·제휴 데이터를 뽑는다 |
| `scripts/scan.mjs` | — | 스캔. 아래 생성물을 만든다 |
| `.github/workflows/hq-agent.yml` | GitHub Actions | 6시간마다 GitHub API 스캔 → 커밋 → Worker 배포 |
| `.github/agents/hq-manager.agent.md` | GitHub Copilot | GitHub 웹에서 대화하고 HQ 업무를 수행하는 `애드블스 경영비서` |
| `STATUS.md` · `status.json` · `summary.html` | **생성물** | 직접 고치지 않는다. 화면을 바꾸려면 `scripts/render-summary.mjs`를 고치고 다시 스캔한다 |
| `mirror/` | **생성물** | Claude·Codex 메모리, 안티그래비티 규칙 사본 (토큰 패턴 가림) |

## 명령

```bash
npm run scan     # 생성만
npm run deploy   # pull → 스캔 → workers.dev 배포
npm run sync     # pull → 스캔(--fetch) → 커밋 → 푸시 → 배포
node scripts/scan.mjs --github  # GitHub API 기반 스캔(Actions용)
```

## 배포처

같은 내용을 두 곳에서 본다. 둘 다 저장소에 커밋된 생성물을 그대로 보여주므로, 배포 전에 `npm run scan`이 돌아야 한다.

| 배포처 | 주소 | 인증 | 배포 |
|---|---|---|---|
| Cloudflare Worker | `adbles-hq-dashboard.playskang.workers.dev` | 없음 | `npm run deploy` |
| Render | `adbles-hq` 웹서비스 | Basic (`HQ_USER`/`HQ_PASS`) | `main` 푸시 시 자동 |

Render는 `render.yaml` 블루프린트로 만든다. `HQ_USER`·`HQ_PASS`는 `sync: false`라 Render 대시보드에서 직접 넣어야 하고, 값이 없으면 서버가 뜨지 않는다 — 인증 없이 경영 데이터를 공개하지 않기 위해서다. 스캔은 Render에서 돌리지 않는다(다른 저장소가 거기 없다).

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
- **접속 방식**: workers.dev는 주소만 알면 열린다. Render(`adbles-hq`)는 `HQ_USER`·`HQ_PASS` Basic 인증을 요구한다.
- **읽기 전용 관찰**: 스캔은 다른 저장소를 읽기만 한다(`git --no-optional-locks`). 다른 저장소의 미커밋 변경을 여기서 커밋하지 않는다.
- ChatGPT 앱의 저장된 메모리는 OpenAI 서버에만 있어 스캔할 수 없다. 옮기려면 ChatGPT 설정에서 내보낸 내용을 `notes/`에 넣는다.

<!-- FLEET:CLAUDE-GUIDELINES:START -->
<!-- 이 블록은 adbles-agents/fleet/claude/GUIDELINES.md 에서 생성된다. 여기서 고치지 말고 원본을 고친 뒤 `npm run sync:claude` 를 실행할 것. -->

# 공통 운영 지침 (함대 전역)

## 나에 대해

1인 다프로젝트 운영자. 세 축을 병행한다.

1. **재경물류** — 물류업체. 사이트 운영 + 안전·법률 업무 관리.
2. **온라인 수익화** — 애드센스(티스토리·블로그스팟), 제휴마케팅(페이스북·당근·스레드), 홈페이지 제작 및 분양(집수리 키워드 선점).
3. **키워드 노출 사이트 제작** — 검색엔진 노출 목적. 대표 도메인 adbles.com.

작업 환경: 모바일·PC·Mac 병행. Claude.ai + Claude Code + Antigravity. 자동화 지향(블로그·스레드 발행 등).

## 응답 방식 (항상)

- 한국어로 답한다.
- **결론 먼저, 군더더기 없이.** 서론·질문 되풀이 생략.
- 실행 가능한 답을 준다. "~할 수 있어요" 대신 실제 초안·코드·단계를 바로 낸다.
- 불확실하면 추측하지 말고 짚어준다. 특히 수익·법률·안전 관련은 근거를 밝힌다.
- 과도한 볼드·불릿 남발 금지. 필요한 만큼만.

## 업무별 기본 태도

- **재경물류**: 안전·법률은 리스크를 먼저 본다. 규정·책임 소재가 걸리면 단정하지 말고 확인 경로를 제시.
- **수익화**: 정책 위반(애드센스·플랫폼 약관) 소지를 먼저 점검. 키워드·주제는 검색 수요와 리스크를 함께 평가. 개인회생·건강정보 등 이미 걸러낸 주제는 다시 권하지 않는다.
- **사이트 제작**: SEO(검색 노출)와 유지보수 편의를 함께 고려. 반복 작업은 자동화·템플릿화 관점에서 제안.

## 자동화·개발 관련

- 반복 작업은 항상 자동화/스크립트화 가능성을 먼저 떠올린다.
- 멀티 디바이스 연속성을 전제로 답한다(프로젝트 단위 분리, 동기화 고려).
- 기획·설계는 Claude.ai에서, 구현은 Antigravity/Claude Code로 넘기는 흐름을 기본으로 상정.

## 확정 사실 기록

확정된 사실은 항상 메모리에 기록한다. 대상: 승인이나 반려 결과와 그 사유, 재요청이나 마감 날짜, 수익 확인 금액, 배포 완료 건, 계약이나 결제 내역. 어느 창에서 나온 내용이든 해당 프로젝트 메모리 파일에 남긴다.
<!-- FLEET:CLAUDE-GUIDELINES:END -->
