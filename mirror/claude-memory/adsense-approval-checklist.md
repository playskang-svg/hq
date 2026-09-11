---
name: adsense-approval-checklist
description: 애드센스 승인 준비 체크리스트와 게시자 ID — nutrifit.kr에서 실제로 걸렸던 항목 기준
metadata: 
  node_type: memory
  type: project
  originSessionId: 5c3ff3ec-29bf-4f07-9c3b-828623a8acfd
  modified: 2026-09-11T06:18:32.739Z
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

## 승인 후 할 일

- 자동광고용 `adsbygoogle.js` 스크립트 삽입 (심사 단계에서는 넣지 않았다)
- 광고 밀도가 본문을 가리지 않는지 확인
