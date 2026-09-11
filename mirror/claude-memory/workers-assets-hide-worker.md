---
name: workers-assets-hide-worker
description: Cloudflare Workers Assets는 정적 파일이 매칭되면 워커를 호출하지 않는다 — 홈 사전렌더가 조용히 사라지는 원인
metadata: 
  node_type: memory
  type: reference
  originSessionId: 5c3ff3ec-29bf-4f07-9c3b-828623a8acfd
  modified: 2026-09-09T08:13:26.414Z
---

**Cloudflare Workers + Assets 구성에서 `dist/index.html`이 있으면 `/` 요청은 워커에 도달하지 않는다.**

워커에 홈 사전렌더 코드를 아무리 잘 짜 넣어도 실행되지 않는다. 에러도 로그도 없이 앱 셸만 나가고, 크롤러는 `<title>` 하나뿐인 빈 문서를 본다. nutrifit.kr에서 홈이 **48자**로 나가고 있었다 (2026-09-09 발견, 정상화 후 13,252자).

`/health/*` 같은 경로는 자산에 없으니 워커로 오기 때문에, **일부 경로만 정상이고 홈만 빈 문서인 상태**가 되어 알아채기 어렵다.

해결은 `wrangler.jsonc`:

```jsonc
"assets": {
  "directory": "./dist",
  "binding": "ASSETS",
  "run_worker_first": ["/", "/index.html"]
}
```

배포 후 확인 — 50자 근처면 이 설정이 빠진 것이다.

```bash
curl -s https://<도메인>/ | sed 's/<[^>]*>/ /g' | tr -s "[:space:]" " " | wc -c
```

SPA를 워커에 얹은 사이트 전부([[adbles-deploy-path]], [[petpedia-deploy-path]], [[nutrifit-deploy-and-automation]])에 같은 함정이 있다. 애드센스 심사와 SEO에 직결되므로 새 사이트를 띄우면 홈부터 이 명령으로 재 본다.
