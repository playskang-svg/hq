---
name: google-account-psaksg
description: 서치콘솔·애드센스·색인 작업에 쓰는 구글 계정은 psaksg@gmail.com이다. 로그인 계정 playskang@gmail.com과 다르다
metadata: 
  node_type: memory
  type: project
  originSessionId: 1fc170d7-1598-4c9c-b375-3684f8b759c8
  modified: 2026-09-09T08:05:58.913Z
---

**사이트 운영용 구글 계정은 `psaksg@gmail.com`이다.** 애드센스 신청 계정이자 서치콘솔 속성 소유 계정이다.

Claude 세션에 잡히는 사용자 이메일 `playskang@gmail.com`은 클로드 로그인 계정일 뿐이고, 검색엔진 관련 작업에는 쓰면 안 된다. 2026-09-09에 사용자가 세 번 연달아 강조한 사항이다.

**Why:** 색인 요청·서치콘솔 속성 등록·애드센스 연동을 엉뚱한 계정으로 하면 애드센스 심사와 소유권 인증이 깨진다. 계정을 되돌리려면 속성을 다시 만들고 소유권 확인부터 다시 해야 한다.

**How to apply:**
- 서치콘솔 속성 추가, 소유권 확인, 애드센스 연동은 전부 `psaksg@gmail.com`으로 로그인한 상태에서 한다. 브라우저를 열어야 하는 단계(네이버 가이드 포함)에서 로그인 계정을 먼저 확인한다.
- 서비스 계정 `autoindex-sa@gen-lang-client-0203731890.iam.gserviceaccount.com`(키: `~/dev/Agent/autoindex/.secrets/gsc-sa.json`)에 권한을 주는 쪽도 `psaksg@gmail.com`이어야 한다.
- 2026-09-09 실측: 이 서비스 계정이 `siteOwner`로 접근 가능한 속성은 `sc-domain:isatips.adbles.com` **하나뿐**이다. 나머지 사이트는 psaksg 계정 서치콘솔에서 이 서비스 계정을 사용자로 추가해야 구글 색인 요청이 나간다. 자세한 건 [[autoindex-gsc-permission-gap]].

[[gsc-api-two-versions]] · [[isatips-seo-state]]
