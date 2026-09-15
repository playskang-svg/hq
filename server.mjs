// Render 웹서비스 진입점.
// Cloudflare Worker(worker.js)와 같은 경로를 제공하되, 경영 데이터가 공개 URL에
// 그대로 노출되지 않도록 Basic 인증을 먼저 통과시킨다.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import url from "node:url";

const HQ = path.dirname(url.fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const USER = process.env.HQ_USER || "";
const PASS = process.env.HQ_PASS || "";
const NOINDEX = "noindex, nofollow, noarchive, nosnippet, noimageindex";

if (!USER || !PASS) {
  console.error("HQ_USER / HQ_PASS 환경변수가 없습니다. 인증 없이 경영 데이터를 공개할 수 없어 중단합니다.");
  process.exit(1);
}

// 길이가 달라도 같은 시간이 걸리도록 해시를 비교한다.
const digest = (s) => crypto.createHash("sha256").update(s).digest();
const EXPECT = digest(`${USER}:${PASS}`);

function authorized(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Basic ")) return false;
  let decoded;
  try {
    decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  } catch {
    return false;
  }
  return crypto.timingSafeEqual(digest(decoded), EXPECT);
}

function read(file) {
  return fs.readFileSync(path.join(HQ, file), "utf8");
}

function send(res, body, type = "text/html; charset=utf-8") {
  res.writeHead(200, {
    "Content-Type": type,
    "X-Robots-Tag": NOINDEX,
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(body);
}

// 편집 대시보드에서 요약판·사이트로 돌아가는 버튼.
const QUICK_LINKS = `
    <div style="position:fixed;bottom:16px;right:16px;z-index:9999;display:flex;gap:6px">
      <a href="/" style="display:inline-flex;align-items:center;gap:6px;background:rgba(20,23,28,.9);border:1px solid #2a2f38;color:#e8a33d;font-size:11px;padding:6px 12px;border-radius:8px;text-decoration:none">◐ 경영본부</a>
      <a href="/links" style="display:inline-flex;align-items:center;gap:6px;background:rgba(20,23,28,.9);border:1px solid #2a2f38;color:#f0f1f3;font-size:11px;padding:6px 12px;border-radius:8px;text-decoration:none">↗ 사이트</a>
    </div>`;

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;

  if (pathname === "/healthz") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    return res.end("ok");
  }

  if (pathname === "/robots.txt") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": NOINDEX });
    return res.end("User-agent: *\nDisallow: /\n");
  }

  if (!authorized(req)) {
    res.writeHead(401, {
      "WWW-Authenticate": 'Basic realm="ADBLES HQ", charset="UTF-8"',
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": NOINDEX,
    });
    return res.end("인증이 필요합니다.");
  }

  try {
    if (pathname === "/" || pathname === "/summary") return send(res, read("summary.html"));
    if (pathname === "/links") return send(res, read("links.html"));
    if (pathname === "/status.md") return send(res, read("STATUS.md"), "text/plain; charset=utf-8");
    if (pathname === "/status.json") return send(res, read("status.json"), "application/json; charset=utf-8");
    if (pathname === "/dashboard") {
      const html = read("hq-dashboard.html");
      return send(res, html.includes("</body>") ? html.replace("</body>", QUICK_LINKS + "</body>") : html + QUICK_LINKS);
    }
  } catch (err) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": NOINDEX });
    return res.end("화면을 읽지 못했습니다: " + err.message);
  }

  res.writeHead(302, { Location: "/", "X-Robots-Tag": NOINDEX });
  res.end();
});

server.listen(PORT, () => console.log(`[hq] :${PORT} — Basic 인증 사용자 ${USER}`));
