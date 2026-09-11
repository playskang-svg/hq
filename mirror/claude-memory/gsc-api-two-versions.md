---
name: gsc-api-two-versions
description: 서치콘솔 API는 webmasters/v3와 v1 두 갈래 — 속성·성과·사이트맵은 v3, URL 검사만 v1
metadata:
  type: reference
---

구글 서치콘솔 API는 하나로 통일돼 있지 않다. 섞어 쓰면 404가 조용히 난다.

- `https://www.googleapis.com/webmasters/v3` — 속성 목록(`/sites`), 검색 성과(`/sites/{prop}/searchAnalytics/query`), 사이트맵(`/sites/{prop}/sitemaps`)
- `https://searchconsole.googleapis.com/v1` — **URL 검사만** (`/urlInspection/index:inspect`)

**Why:** `searchconsole.googleapis.com/v1`에는 `/sites`가 없다. 신버전 호스트로 통일하면 그럴듯해 보이지만 404가 나고, 에러 본문이 비어 있어 권한 문제로 오진하기 쉽다. `rankcheck`의 `scripts/gsc.mjs`가 실제로 이 이유로 죽어 있었다(2026-09-09 수정).

**How to apply:** 404가 뜨면 권한을 의심하기 전에 호스트/버전부터 본다. 403이라야 권한 문제다. 스크립트에는 `WMT`/`SC` 두 상수를 따로 둔다.

서비스 계정은 `autoindex`와 공용이다: 키 `~/dev/Agent/autoindex/.secrets/gsc-sa.json`, 계정 `autoindex-sa@gen-lang-client-0203731890.iam.gserviceaccount.com`. rankcheck는 `~/dev/Agent/rankcheck/.env`의 `GOOGLE_SA_KEY_FILE`로 이 경로를 가리킨다 — 키를 복사해 두 곳에 두지 않는다.

관련: [[isatips-seo-state]], [[seo-skill-chain]]
