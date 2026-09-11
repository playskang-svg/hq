---
name: batterycall-history-split
description: 배터리콜 로컬(~/dev/batterycall)과 원격(playskang-svg/baro-battery)이 공통 조상 없는 다른 사이트다. 정본 결정 대기 중
metadata:
  type: project
---

2026-09-10 발견. `~/dev/batterycall` 의 main과 `playskang-svg/baro-battery` 의 main은
**공통 조상이 없다**(로컬 7커밋 / 원격 10커밋). 같은 이름의 서로 다른 사이트다.

- 로컬: IndexNow 키파일, RSS 피드, 제조사/차종 2단 선택, 대구 지역 모듈화
- 원격: AI Studio 가이드, pSEO 지역 페이지, auto-publish 스킬 문서

**여기서 `git pull --rebase` 를 돌리면 전 파일이 충돌하고, abort 하면 스테이징한 것까지 날아간다.**
한 번 겪었다. `deploy-fleet.mjs push` 에 가드를 넣어 두었지만, 다른 경로로 접근할 때도 조심할 것.

정본이 정해지기 전까지 배터리콜은 함대 자동화에서 빠져 있다 —
워크플로가 푸시되지 않았고 크론도 돌지 않는다. 시크릿은 이미 등록돼 있다.

관련: [[fleet-automation]]
