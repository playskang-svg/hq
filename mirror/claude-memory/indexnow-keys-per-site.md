---
name: indexnow-keys-per-site
description: IndexNow 키는 사이트마다 다르다. .env 단일 키로 전 사이트 제출하면 403이 난다
metadata: 
  node_type: memory
  type: project
  originSessionId: 1fc170d7-1598-4c9c-b375-3684f8b759c8
  modified: 2026-09-10T08:20:23.502Z
---

**IndexNow 키는 사이트마다 다르다.** `~/dev/Agent/autoindex/.env`의 `INDEXNOW_KEY`(`ec0de9…`) 하나로 전 사이트가 된다는 가정은 틀렸다. 정본은 `~/dev/Agent/autoindex/data/indexnow-keys.json`이다.

- `isatips.adbles.com` → `cc0738…` (env 키와 다름)
- `japan.noluga.com` → `4f285c…` — env 키 파일이 200으로 서빙되는데도 403 `UserForbiddedToAccessSite`가 났고, 같은 사이트의 다른 키로는 통과했다
- `vpn.adbles.com` → `513f7c…`
- cheonan · batterycall · gajun · petpedia → env 기본키로 정상

**Why:** `ping.mjs`는 env 키만 쓰므로 키가 어긋난 사이트는 조용히 403으로 끝난다. "완료" 메시지는 그대로 찍혀서 성공한 줄 알게 된다.

**How to apply:**
- 제출 전에 `curl -s -o /dev/null -w '%{http_code}' https://<도메인>/<키>.txt`로 200을 확인한다.
- 403이 나면 그 프로젝트 `public/` 안의 다른 `*.txt` 키로 재시도한다. 사이트에 키 파일이 여러 개 있는 경우가 있다.
- 2026-09-09에 `chonan-dongnamgu`(assets=`public/`)와 `Nutrifit`(assets=`dist/`, `vite build` 필요)에 env 기본키 파일을 만들어 wrangler로 배포했고, 색인 제출까지 끝냈다.

**키 파일을 막 배포한 직후엔 `api.indexnow.org`가 403 `SiteVerificationNotCompleted`를 낸다.** 2026-09-10 수리위키 실측: 같은 요청을 엔진 엔드포인트(`www.bing.com`·`searchadvisor.naver.com`·`yandex.com`·`search.seznam.cz` 의 `/indexnow`)에 직접 보내면 즉시 200/202로 받았다. 신규 사이트는 집계 엔드포인트가 거절하면 엔진별로 직접 쏜다. 네이버도 IndexNow 참여 엔진이다.

[[autoindex-gsc-permission-gap]] · [[google-account-psaksg]]
