---
name: newproject-folder
description: 사이트 개발 계획의 정본은 ~/dev/newsiteplan/plan/ 이고 newproject 스킬이 관리한다
metadata:
  type: project
---

2026-09-07에 만들었고 2026-09-08에 `~/dev/newsiteplan/plan/`으로 옮겼다 (처음엔 `~/New_project/`였는데 `~/dev` 밖이라 프로젝트 규칙·스킬 체계 바깥이었다). 그날 대화에서 나온 사이트 개발 계획 전부를 실행 가능한 문서로 정리한 곳이다.

```
~/dev/newsiteplan/plan/
├── README.md                 전체 지도 · 현황표 · 순서 · 막힌 것
├── 00_공통규칙.md             모든 사이트 공통 골격 ← 최상위 기준
├── 01_살림연구소.md           착수 예정 1순위
├── 02_영양제.md               설계 완료
├── 03_이사팁스_색인복구.md     신규 건 전부의 선행 조건
├── 04_VPN_겜스고.md
├── 05_아이디어백로그.md        컴퓨터·가전·선물·반려동물·재미테스트
└── data/                     검색광고 API 실측 키워드
```

**관리 스킬은 `newproject`다** (`~/dev/Agent/newproject/SKILL.md`, 전역 링크 있음).
호출: "계획 구체화해줘" / "뉴프로젝트" / `$newproject`.
새 아이디어·결정을 알맞은 문서에 넣고 문서 간 일관성을 지킨다. 사이트를 만들지는 않는다.

**메모리와 어긋나면 그 폴더가 최신이다.** 메모리에는 짧은 판단 근거만 두고
실행 가능한 상세는 폴더에 둔다. 계획을 물어오면 메모리로 답하지 말고 폴더를 먼저 읽는다.

관련: [[site-ideas-backlog]] · [[salimlab-hub-plan]] · [[seo-skill-chain]]
