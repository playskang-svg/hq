---
name: tipspedia-site
description: "팁스피디아(tipspedia.kr, 부제 꿀팁 인사이트) — 폴더 ~/dev/Tipspidea/tipspedia_main. 한국적 디자인, 사람 사진은 한국인만, 새 글은 goldkey 1위가능 키워드, 애드센스 준비 20편"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4ce5d403-02f5-481d-8b9c-07f942dbf32d
  modified: 2026-09-12T16:25:15.800Z
---

2026-09-11 착수. 사용자가 AXIS BRIEF형 인사이트 뉴스룸 디자인을 첨부하고 "팁스피디아 컨셉 — 생활 속 이슈 및 숨은팁"으로 지시했다.

- **도메인**: 사용자는 Tipspedia.com을 말했지만 HugeDomains 판매 매물이었다(NameBright NS). 선택으로 보유 중인 **tipspedia.kr 루트**에 붙였다. 같은 존에 pet·travelpromotion 서브도메인이 있다.
- **살림연구소와 경계 분리**(사용자 선택): 팁스피디아는 숨은돈찾기·환불·보상·보이스피싱·증명서발급·생활정보. 청소·정리·요금 절약 방법은 살림연구소가 깊게 맡는다.
- **정적 블로그**(사용자 선택): 첨부의 글쓰기·수정·삭제·비밀글·댓글 화면은 만들지 않았다. 글은 `content/<데스크>/*.md` → PR 머지 → autopub_f 배포.
- 메뉴 라벨은 searchad 실측으로 골랐다(숨은돈찾기 1,700 · 환불 4,670 · 보이스피싱 12,570 · 증명서발급 510 · 생활정보 490). "스마트폰꿀팁·생활팁·생활이슈"는 바닥값이라 기각.
- 첫 10편은 데스크별 조사 에이전트 5개가 공식 출처로 썼다. 공통규칙은 **10편 뒤 멈추고 색인 확인**이지만, 2026-09-11 사용자가 "애드센스 승인요건을 위한 주제와 키워드는 유니크한 제목의 키워드이면서 황금키워드로 선정해"라고 지시해 goldkey로 고른 10편을 더해 **20편에서 멈췄다**. 9/18 색인 확인 전 추가 집필 금지.
- **폴더 이동**: 2026-09-11 사용자가 `~/dev/tipspedia` → `~/dev/Tipspidea/tipspedia_main`으로 옮겼다(같은 폴더에 sunmool·travelcoupon).
- **사용자 지시(2026-09-11)**: 사진 속 사람은 **한국인만**. 부제 **"꿀팁 인사이트"**. 디자인에 **한국적 정서** — 한지 바탕·명조 제목·인주 낙관·오방색 데스크 색·띠살문 자리표시·절기 표기로 반영했다.
- **황금키워드 = goldkey `1위가능`**: 질의어를 정면으로 겨냥한 상위 글이 0건인 자리를 "유니크한 제목 키워드"로 해석했다. 환불·생활정보 데스크는 1위가능이 거의 없어 겨냥 글이 적은 쪽(기프티콘환불 등)과 대량 수요(민방위교육)로 채웠다.
- Firebase 프로젝트 id는 `tipspedia-kr`(`tipspedia`는 남이 선점). 배포 시크릿 `FIREBASE_SERVICE_ACCOUNT_TIPSPEDIA_KR`.
- 문의 주소 `contact@tipspedia.kr`은 MX가 없어 메일이 오지 않는다(nutrifit·gajun도 같은 상태). 키체인 `cloudflare-dns-token`에는 Email Routing 권한이 없어(403) API로 못 연다 — 대시보드에서 사용자가 켜야 한다.

**How to apply:** 팁스피디아 글을 쓸 때는 저장소의 `CONTENT_GUIDE.md` 경계·사실확인 규칙을 따른다. 배포는 [[firebase-autodeploy-autopub-f]]. 약칭은 [[site-nicknames]], 경계 근거는 [[salimlab-hub-plan]].

**2026-09-13 추가 지시 — 신규 카테고리 계획 (9/18 색인 확인 후 착수, 상세는 프로젝트 `CLAUDE.md`에 기록):**
- 주식정보·도서리뷰·운세: 데스크당 15편, [[keyword-volume-floor-rule]] 그대로 적용(월 300 이상). 주식정보는 종목 추천·목표가 금지(자본시장법 유사투자자문업 리스크) — 교육형 콘텐츠만.
- 건강정보: `~/dev/Nutrifit`(nutrifit.kr) 정보성 글을 각색해 새로 쓰고 두 사이트 상호 링크.
- 사이트모음: 새 데스크지만 15편이 아니라 허브 페이지 1개 — 소유 사이트 전체 이름·링크.
- 기존 `news`(생활정보) 데스크: pet.tipspedia.kr 키워드 타깃으로 **하루 2편 이상 상시 발행**(1회성 아님), 매 편 펫피디아 상호 링크 기본 포함.
- 문의 이메일은 `cosmos0302@kakao.com`으로 변경 완료(2026-09-13, PR #4 배포 확인).
