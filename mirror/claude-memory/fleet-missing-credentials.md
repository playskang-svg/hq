---
name: fleet-missing-credentials
description: 함대 자동화에 남은 시크릿 공백 — CLOUDFLARE_API_TOKEN 이 5개 사이트에 없어 재고 방출이 막힌다. ANTHROPIC_API_KEY 는 쓰지 않기로 했다
metadata:
  type: project
---

2026-09-10 기준. 로컬 키체인·`.env` 어디에도 없어 사용자가 직접 발급해야 하는 것들이다.
없으면 해당 단계가 조용히 건너뛰어지고 sitemgr가 이슈에 「막힌 곳」으로 남긴다.

| 시크릿 | 없으면 | 발급처 |
|---|---|---|
| ~~`ANTHROPIC_API_KEY`~~ | **쓰지 않는다** (2026-09-10 사장님 결정). 집필은 맥 요금제 claude 또는 Codespace Copilot | — |
| `CLOUDFLARE_API_TOKEN` / `_ACCOUNT_ID` | 일본·천안동남구·천안놀러가·가전·펫피디아 **재고 방출 보류**(꺼내지 않고 보존). 이사팁스·뉴트리핏은 등록됨, VPN 은 Pages 라 불필요 | Cloudflare 대시보드 → `scripts/set-secret.sh` |
| `FLEET_READ_TOKEN` | 중앙 저장소의 fleet-report 가 다른 저장소 실행 이력을 못 읽는다 | GitHub PAT (repo 읽기) |

이미 등록해 둔 것: `AGENTS_DEPLOY_KEY`(12개 전부), 네이버 검색광고 3종·`GOOGLE_SA_KEY`·쿠팡 2종(콘텐츠 9개).

관련: [[fleet-automation]]
