---
name: site-nicknames
description: 사용자가 작업을 요청할 때 쓰는 사이트 약칭 ↔ 도메인 ↔ ~/dev 프로젝트 폴더 매핑
metadata: 
  node_type: memory
  type: project
  originSessionId: ca54d62f-a5a4-404e-86b4-50bdc8476ef4
  modified: 2026-09-12T22:46:44.687Z
---

사용자는 사이트를 도메인이 아니라 한국어 약칭으로 부른다. 2026-09-07에 "이사팁스=isatips.adbles.com, 일본여행=japan.noluga.com 이런식"이라고 직접 알려준 규칙.

| 약칭 | 도메인 | 폴더 |
|---|---|---|
| 이사팁스 (이사준비백서) | isatips.adbles.com | `~/dev/isatipsadbles` |
| 일본여행 | japan.noluga.com | `~/dev/japantravelsite` |
| VPN | vpn.adbles.com | `~/dev/vpn` |
| 천안 동남구 | chonan-dongnamgu.noluga.com | `~/dev/chonan-dongnamgu` |
| 천안놀러가 (서북구 성성·신부·두정) | cheonan.noluga.com | `~/dev/cheonan-noluga` — 두 천안 사이트 모두 사이트명이 "천안놀러가"라서 "천안놀러가"만 들으면 어느 쪽인지 되묻는다 |
| 선물저널 | present.tipspedia.kr | `~/dev/Tipspidea/sunmool` (Firebase `tipspedia-kr` / 사이트 `tipspedia-present`, 저장소 playskang-svg/sunmool, main 머지 → Actions 배포) |
| 경영본부 · 경영보드 (HQ 대시보드) | adbles-hq-dashboard.playskang.workers.dev (hq.noluga.com은 9/11 DNS 삭제) | `~/dev/hq` — 작업 전 pull 필수 [[hq-pull-first]] |
| 퇴직생활연구소 (퇴기사) | adbles.com | `~/dev/adbles` |
| 가전 (가전비교연구소) | gajun.kr | `~/dev/Gajun` |
| 펫피디아 | pet.tipspedia.kr | `~/dev/pet.tipspidia` |
| 팁스피디아 | tipspedia.kr (루트) | `~/dev/Tipspidea/tipspedia_main` (Firebase `tipspedia-kr`, 저장소 playskang-svg/tipspedia) — [[tipspedia-site]] |
| 쿠폰팁스피디아 (트래블쿠폰) | travelcoupon.tipspedia.kr | `~/dev/Tipspidea/travelcoupon` (git 저장소 아님, `npx wrangler deploy` 직접 배포) — [[travelcoupon-site]] |
| 여행할인백과 | travelpromotion.tipspedia.kr | `~/dev/travelpromotion` (저장소 playskang-svg/travelpromotion, PR 머지 → autopub_f Firebase) |
| 놀러가 | noluga.com (루트) | 로컬 코드 없음 — 티스토리 블로그(커스텀 도메인). 운영은 noluga-content-operator 스킬. `~/dev/Noluga`는 빈 폴더 |
| 배터리콜 | batterycall.kr | `~/dev/batterycall` (Workers `batterycall`, 원격 playskang-svg/baro-battery와 이력 분기 — [[batterycall-history-split]]) |
| 수리위키 | suriwiki.com | `~/dev/suriwiki` (앱은 `web/`, 저장소 playskang-svg/rsuri. main 머지 → deploy.yml이 Workers 배포) |

경영본부는 Cloudflare Worker(PIN은 Worker 시크릿 `HQ_PIN`)와 Artifact `6e1676f0-a5c4-41f7-be66-4b6de411b9a2` 두 곳에 같은 `hq-dashboard.html`이 올라간다 — 한쪽만 갱신하면 어긋난다. 구조는 [[hq-observation-hub]].

`~/dev/adbles`는 adbles.com 본체(사이트명 퇴직생활연구소)이고, 같은 폴더에서 proshot·myreceipt 등 자매 도메인도 언급된다. 새 약칭이 나오면 여기에 추가한다.

폴더명과 약칭이 어긋난다 — 이사팁스는 `isatipsadbles`, 일본여행은 `japantravelsite`인데 도메인은 `japan.noluga.com`(폴더 안에 옛 `japantravel.adbles.com` 흔적도 남아 있다). 약칭만 듣고 폴더를 추측하지 말고 이 표를 쓴다.

관련: [[ask-when-target-unclear]], [[petpedia-deploy-path]]
