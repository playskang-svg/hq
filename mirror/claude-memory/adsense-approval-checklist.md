---
name: adsense-approval-checklist
description: 애드센스 승인 준비 체크리스트와 게시자 ID — nutrifit.kr에서 실제로 걸렸던 항목 기준
metadata: 
  node_type: memory
  type: project
  originSessionId: 5c3ff3ec-29bf-4f07-9c3b-828623a8acfd
  modified: 2026-09-12T22:46:19.411Z
---

**게시자 ID: `ca-pub-4030620718116834`** (playskang@gmail.com 계정)

사이트 연결은 셋 중 하나면 된다. nutrifit.kr은 메타태그 + ads.txt 둘 다 넣었다.

```html
<meta name="google-adsense-account" content="ca-pub-4030620718116834" />
```
```
google.com, pub-4030620718116834, DIRECT, f08c47fec0942fa0
```

두 ID가 다르면 애드센스가 "인증되지 않은 판매자"로 표시한다. **승인 전에 가짜 ID로 ads.txt를 올리지 않는다.**

## nutrifit.kr 신청 전 자체 점검에서 걸렸던 것 (2026-09-09 해결)

**애드센스가 거절한 게 아니다.** nutrifit은 거절된 적이 없다(2026-09-11 사용자 정정). 아래는 신청 전에 스스로 찾아 고친 항목이다 — "거절 사유"라고 말하지 않는다.

1. **정책 페이지 부재** — `/about` `/editorial` `/contact` `/privacy` `/terms`가 전부 404였다. 한국 심사 최다 거절 사유. 개인정보처리방침에는 쿠키·제3자 광고·DART 쿠키·옵트아웃 경로를 반드시 명시한다.
2. **홈이 크롤러에게 빈 문서** — [[workers-assets-hide-worker]]. 이게 가장 컸다.
3. **글 3편** — 15편으로 늘렸다.
4. **검증되지 않은 신뢰 표기** — 헤더에 "미국 의학자문위(MAB) 검증"이 걸려 있었다. 실제 절차가 없는 표기는 YMYL에서 가장 위험하다. 걷어내고 편집 원칙 페이지 공개로 대체했다.

## 글자 수 기준

**본문 공백 제외 2,000자 이상**을 최소선으로 잡는다. 요약·FAQ 포함 페이지 전체로는 2,600자 이상이 된다. nutrifit은 `npx tsx scripts/count-chars.ts`로 확인한다 — 표·콜아웃 안의 글까지 세도록 렌더 후 측정한다.

분량은 채우는 것이 아니라 **빠진 내용을 넣어서** 늘린다.

## 도메인별 현황 (2026-09-11 라이브 실측 + hq 기록)

애드센스는 루트 도메인 단위로 심사한다. 서브도메인 사이트는 따로 신청하지 않고 루트를 따라간다.

- **adbles.com** — 신청 후 반려, 9/16부터 재요청 가능. isatips·vpn·myreceipt·proshot이 여기에 딸려 있다
- **tipspedia.kr** — 연결 코드 라이브, 9/14 신청 예정. pet·present·travelcoupon·travelpromotion이 딸려 있다. travelcoupon은 2026-09-13에 빈 셸(61자)·출처 없는 쿠폰 코드 문제를 정리했다 — [[travelcoupon-site]]
- **noluga.com** — 2026-09-12 실측으로 복구 확인: 루트 200, 티스토리 SSL(Let's Encrypt) 9/11 발급, `/sitemap.xml` 200. 티스토리 도메인 설정 화면의 "사이트맵을 찾을 수 없습니다"는 연결 직후 재검사 지연이었다. japan·cheonan·chonan-dongnamgu·funny가 여기에 매여 있다
- **batterycall.kr · suriwiki.com** — 연결 코드 없음, 준비 전
- **nutrifit.kr · gajun.kr · atttrip.com · spekers.co.kr** — 연결 코드는 라이브인데 신청 여부 기록이 없다. 콘솔에서 확인 필요
- **비즈헬프(bizhelp.kr)** — 2026-09-12부로 대상 제외 철회, `google-adsense-account` 메타태그(ca-pub-4030620718116834, 사용자 확인) 연결 완료·라이브. 글 40개로 확장, 이용약관·robots Mediapartners-Google 허용 등 승인 사전점검도 함께 반영함. 재경은 여전히 대상에서 뺀다

⚠️ 이 파일은 게시자 ID를 playskang 계정 것으로 적었지만 [[google-account-psaksg]]는 애드센스 계정을 psaksg라고 한다. 둘 중 하나는 틀렸다 — 신청 전에 콘솔에서 확인한다.

## 승인 후 할 일

- 자동광고용 `adsbygoogle.js` 스크립트 삽입 (심사 단계에서는 넣지 않았다)
- 광고 밀도가 본문을 가리지 않는지 확인
