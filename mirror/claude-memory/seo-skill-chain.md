---
name: seo-skill-chain
description: SEO 수익화용 자체 제작 스킬 6개 — rankcheck → goldkey → postgen → ship 체인과 jisikin·naver-blog. 서브에이전트가 아니라 전부 스킬이다
metadata:
  node_type: memory
  type: project
---

2026-09-07에 만든 자체 스킬들. 원본은 `~/dev/skill/<이름>/SKILL.md`, 전역 링크는 `~/.claude/skills/<이름>`.

**전부 "스킬"이다. 서브에이전트가 아니다.** 2026-09-07 기준 `~/.claude/agents/`는 존재하지 않는다. 사용자가 이 구분을 직접 지적했으므로(2026-09-07) 대화에서도 "에이전트"라고 부르지 않는다.

| 순서 | 스킬 | 역할 | 호출 |
|---|---|---|---|
| 1 | `rankcheck` | 1페이지 노출·순위·색인 실측 | "노출 확인해줘" |
| 2 | `goldkey` | 1위 가능 황금키워드 발굴 | "황금키워드 찾아줘" |
| 3 | `postgen` | 그 키워드로 해당 사이트에 글 작성 | "포스팅해줘" |
| 4 | `ship` | 배포 | "$ship" |

체인 밖 단독 스킬: `jisikin`(네이버 지식iN 답변 후 사이트 글 연결), `naver-blog`(네이버 블로그용 재작성으로 유입 유도).

**서브에이전트로 쪼개지 않는 이유.** 무거운 SERP 수집·파싱을 `.mjs` 스크립트가 처리해 모델은 정리된 결과만 본다 — 컨텍스트 오염이 이미 해결돼 있다. 그리고 jisikin 등록·naver-blog 발행·ship 배포·postgen 검수는 사람이 중간에 승인해야 하는데 서브에이전트는 도중에 물어볼 수 없다. 서브에이전트 정의는 Claude 전용이라 안티그래비티가 못 읽는 문제도 있다. 나중에 만들더라도 절차는 SKILL.md 한 곳에 두고 에이전트는 스킬을 호출하는 껍데기만 둔다. 실익이 생기는 경우는 여러 사이트 병렬 측정과 원문을 많이 읽어야 하는 조사 단계뿐이다.

**기술적 전제 — 네이버는 Anthropic 크롤러를 차단한다.** WebFetch·WebSearch·인앱 브라우저·크롬 확장 전부 막힌다. 맥에서 `curl`/`node fetch`로 직접 요청해야 응답이 온다. 스킬들이 이 방식으로 짜여 있으니 "네이버가 막혀서 못 한다"고 보고하면 안 된다. [[agents-run-local]]

**네이버 검색광고 API는 연결돼 있다** (2026-09-07 발급·검증 완료, 같은 날 `.env`에 키 3개 존재를 실측 확인). 자격증명은 `~/dev/skill/goldkey/.env`의 `NAVER_AD_API_KEY`/`NAVER_AD_SECRET_KEY`/`NAVER_AD_CUSTOMER_ID`이고 **값은 화면에 출력하지 않는다.** 이 API의 `keywordstool`이 goldkey의 발굴 엔진이다 — 힌트 5개로 연관 키워드를 월간 검색수·경쟁도와 함께 무더기로 준다. 자동완성은 키가 없을 때의 대체 경로로만 남아 있다.

**검색량 20은 숫자가 아니라 바닥 표시다.** API가 돌려주는 최저 표기값이며 "사실상 검색이 없다"는 뜻이다. 2026-09-07 일본여행 숙소 축 실측에서 `후쿠오카 5만원대 호텔`·`후쿠오카 호텔 후기`·`도톤보리 주변/가까운/인근 호텔`이 모두 여기 걸렸다 — 말이 되는 표현과 검색되는 표현은 다르다. 이런 말은 타깃 키워드가 아니라 제목 후킹 요소로만 쓴다(규칙은 postgen SKILL.md §3-1에 넣어둠).

**구글은 `rankcheck/scripts/gsc.mjs`로 본다** (2026-09-07 추가). 서치콘솔 URL 검사 API로 "왜 색인이 안 되는지" 사유를 직접 받아온다 — `Crawled - currently not indexed`(품질 판정, 글을 더 써도 소용없음)와 `Discovered - currently not indexed`(크롤링 예산, 내부링크 문제)는 처방이 정반대다. 설정 절차는 `rankcheck/docs/GSC_SETUP.md`. 서비스 계정 JSON을 서치콘솔 속성에 "전체" 권한으로 추가해야 동작하고, 이 단계는 사람이 브라우저에서 해야 한다. 네이버 서치어드바이저에는 대응하는 공개 API가 없어 `rank.mjs`가 SERP를 직접 조회한다.

관련: [[isatips-seo-state]] [[site-nicknames]]
