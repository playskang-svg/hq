import dashboardHtml from "./hq-dashboard.html";
import summaryHtml from "./summary.html";
import statusMd from "./STATUS.md";

// PIN과 세션 토큰은 저장소에 두지 않는다 — `wrangler secret put HQ_PIN` / `HQ_AUTH_TOKEN`으로 등록.
const AUTH_COOKIE_NAME = "hq_adbles_auth";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30일

// 사내 전용 페이지 — 검색엔진 색인 차단.
// robots.txt(Disallow)만 쓰면 크롤러가 본문을 못 읽어 URL만 결과에 남을 수 있으므로
// 모든 응답에 X-Robots-Tag를 같이 내려서 색인 자체를 막는다. 이 워커(hq.noluga.com)에만 적용된다.
const NOINDEX = "noindex, nofollow, noarchive, nosnippet, noimageindex";

function getCookie(request, name) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const cookies = cookieHeader.split(";").map((c) => c.trim());
  for (const cookie of cookies) {
    const [k, v] = cookie.split("=");
    if (k === name) return v;
  }
  return null;
}

function renderLoginPage(errorMessage = "") {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <meta name="robots" content="noindex, nofollow, noarchive, nosnippet">
  <title>애드블스 경영본부 대시보드 — 보안 인증</title>
  <style>
    :root {
      --bg: #101317;
      --panel: #181d24;
      --panel-hover: #212732;
      --border: #282f3c;
      --amber: #e8a33d;
      --amber-glow: rgba(232, 163, 61, 0.25);
      --text: #f0f2f5;
      --text-dim: #8c95a5;
      --error: #f05d5e;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --font-sans: -apple-system, BlinkMacSystemFont, "Pretendard", "Segoe UI", Roboto, sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
    body {
      background-color: var(--bg);
      color: var(--text);
      font-family: var(--font-sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .auth-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 36px 28px;
      width: 100%;
      max-width: 380px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.5), 0 0 1px rgba(255,255,255,0.1);
      display: flex;
      flex-direction: column;
      align-items: center;
      transition: transform 0.2s ease;
    }
    .badge {
      display: inline-block;
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--amber);
      background: rgba(232, 163, 61, 0.12);
      border: 1px solid rgba(232, 163, 61, 0.4);
      padding: 4px 10px;
      border-radius: 6px;
      margin-bottom: 14px;
    }
    h1 {
      font-size: 19px;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin-bottom: 6px;
      text-align: center;
    }
    .subtitle {
      font-size: 13px;
      color: var(--text-dim);
      text-align: center;
      margin-bottom: 28px;
    }
    .pin-dots {
      display: flex;
      gap: 16px;
      margin-bottom: 28px;
      justify-content: center;
    }
    .dot {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #252b36;
      border: 2px solid var(--border);
      transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    .dot.filled {
      background: var(--amber);
      border-color: var(--amber);
      box-shadow: 0 0 12px var(--amber-glow);
      transform: scale(1.15);
    }
    .error-msg {
      font-size: 13px;
      color: var(--error);
      min-height: 20px;
      margin-bottom: 16px;
      text-align: center;
      font-weight: 500;
    }
    .keypad {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      width: 100%;
      max-width: 280px;
    }
    .key {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border);
      border-radius: 12px;
      height: 58px;
      font-size: 20px;
      font-family: var(--font-mono);
      font-weight: 600;
      color: var(--text);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      user-select: none;
      transition: all 0.15s ease;
    }
    .key:hover {
      background: var(--panel-hover);
      border-color: rgba(255, 255, 255, 0.15);
    }
    .key:active {
      transform: scale(0.95);
      background: rgba(232, 163, 61, 0.15);
      border-color: var(--amber);
    }
    .key.action {
      font-size: 13px;
      font-family: var(--font-sans);
      color: var(--text-dim);
    }
    .hidden-input {
      position: absolute;
      opacity: 0;
      pointer-events: none;
      width: 1px;
      height: 1px;
    }
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-8px); }
      40%, 80% { transform: translateX(8px); }
    }
    .shake {
      animation: shake 0.4s ease;
    }
    .footer {
      margin-top: 24px;
      font-size: 11px;
      color: #555d6b;
      font-family: var(--font-mono);
    }
  </style>
</head>
<body>
  <div class="auth-card" id="card">
    <div class="badge">ADBLES HQ DASHBOARD</div>
    <h1>경영본부 보안 인증</h1>
    <p class="subtitle">4자리 PIN 번호를 입력하세요</p>

    <div class="pin-dots" id="dots">
      <div class="dot" id="d0"></div>
      <div class="dot" id="d1"></div>
      <div class="dot" id="d2"></div>
      <div class="dot" id="d3"></div>
    </div>

    <div class="error-msg" id="error">${errorMessage}</div>

    <div class="keypad">
      <div class="key" data-val="1">1</div>
      <div class="key" data-val="2">2</div>
      <div class="key" data-val="3">3</div>
      <div class="key" data-val="4">4</div>
      <div class="key" data-val="5">5</div>
      <div class="key" data-val="6">6</div>
      <div class="key" data-val="7">7</div>
      <div class="key" data-val="8">8</div>
      <div class="key" data-val="9">9</div>
      <div class="key action" id="btn-clear">초기화</div>
      <div class="key" data-val="0">0</div>
      <div class="key action" id="btn-back">⌫</div>
    </div>

    <div class="footer">hq.adbles.com • Internal System</div>
  </div>

  <input type="tel" maxlength="4" class="hidden-input" id="hiddenInput" autofocus>

  <script>
    let currentPin = "";
    const dots = [document.getElementById("d0"), document.getElementById("d1"), document.getElementById("d2"), document.getElementById("d3")];
    const errorEl = document.getElementById("error");
    const cardEl = document.getElementById("card");
    const hiddenInput = document.getElementById("hiddenInput");

    function updateDots() {
      dots.forEach((dot, idx) => {
        if (idx < currentPin.length) {
          dot.classList.add("filled");
        } else {
          dot.classList.remove("filled");
        }
      });
    }

    async function submitPin() {
      errorEl.textContent = "인증 중...";
      try {
        const res = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin: currentPin })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          errorEl.style.color = "#4fae7c";
          errorEl.textContent = "인증 성공! 로딩 중...";
          window.location.reload();
        } else {
          showError("비밀번호가 올바르지 않습니다.");
        }
      } catch (err) {
        showError("인증 처리 중 오류가 발생했습니다.");
      }
    }

    function showError(msg) {
      errorEl.style.color = "var(--error)";
      errorEl.textContent = msg;
      cardEl.classList.remove("shake");
      void cardEl.offsetWidth; // re-trigger animation
      cardEl.classList.add("shake");
      currentPin = "";
      updateDots();
    }

    function addDigit(digit) {
      if (currentPin.length < 4) {
        currentPin += digit;
        updateDots();
        errorEl.textContent = "";
        if (currentPin.length === 4) {
          submitPin();
        }
      }
    }

    function backspace() {
      if (currentPin.length > 0) {
        currentPin = currentPin.slice(0, -1);
        updateDots();
        errorEl.textContent = "";
      }
    }

    function clearAll() {
      currentPin = "";
      updateDots();
      errorEl.textContent = "";
    }

    // Keypad Click
    document.querySelectorAll(".key[data-val]").forEach(key => {
      key.addEventListener("click", () => addDigit(key.getAttribute("data-val")));
    });
    document.getElementById("btn-back").addEventListener("click", backspace);
    document.getElementById("btn-clear").addEventListener("click", clearAll);

    // Keyboard support
    window.addEventListener("keydown", (e) => {
      if (e.key >= "0" && e.key <= "9") {
        addDigit(e.key);
      } else if (e.key === "Backspace") {
        backspace();
      } else if (e.key === "Escape") {
        clearAll();
      }
    });

    // Mobile tap anywhere to focus hidden input
    document.body.addEventListener("click", (e) => {
      if (!e.target.closest(".key")) {
        hiddenInput.focus();
      }
    });
    hiddenInput.addEventListener("input", (e) => {
      const val = e.target.value;
      if (val.length > 0) {
        const lastChar = val[val.length - 1];
        if (lastChar >= "0" && lastChar <= "9") {
          addDigit(lastChar);
        }
      }
      e.target.value = "";
    });
  </script>
</body>
</html>`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 검색엔진 색인 차단 — 크롤링은 허용하고 noindex로 막는다.
    // Disallow로 막으면 크롤러가 본문(meta robots)과 X-Robots-Tag를 읽지 못해
    // 결과에 URL만 남는 경우가 생긴다. 또 noluga.com 존에 Cloudflare 관리형
    // robots.txt가 켜져 있어 이 응답 앞에 "User-agent: * / Allow: /"가 자동으로 붙는데,
    // 같은 그룹에 Disallow를 더하면 규칙이 충돌한다.
    if (url.pathname === "/robots.txt") {
      return new Response("User-agent: *\nAllow: /\n", {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Robots-Tag": NOINDEX,
          "Cache-Control": "public, max-age=3600",
        },
      });
    }

    // 로그아웃 요청
    if (url.pathname === "/logout") {
      return new Response(null, {
        status: 302,
        headers: {
          Location: "/",
          "X-Robots-Tag": NOINDEX,
          "Set-Cookie": `${AUTH_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
        },
      });
    }

    // 로그인 API 처리
    if (url.pathname === "/api/login" && request.method === "POST") {
      try {
        const body = await request.json();
        if (env.HQ_PIN && env.HQ_AUTH_TOKEN && body.pin === env.HQ_PIN) {
          return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: {
              "Content-Type": "application/json",
              "X-Robots-Tag": NOINDEX,
              "Set-Cookie": `${AUTH_COOKIE_NAME}=${env.HQ_AUTH_TOKEN}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${COOKIE_MAX_AGE}`,
            },
          });
        } else {
          return new Response(JSON.stringify({ success: false, error: "비밀번호가 올바르지 않습니다." }), {
            status: 401,
            headers: { "Content-Type": "application/json", "X-Robots-Tag": NOINDEX },
          });
        }
      } catch (err) {
        return new Response(JSON.stringify({ success: false, error: "잘못된 요청입니다." }), {
          status: 400,
          headers: { "Content-Type": "application/json", "X-Robots-Tag": NOINDEX },
        });
      }
    }

    // 인증 쿠키 확인
    const authCookie = getCookie(request, AUTH_COOKIE_NAME);
    const isAuthenticated = Boolean(env.HQ_AUTH_TOKEN) && authCookie === env.HQ_AUTH_TOKEN;

    if (!isAuthenticated) {
      return new Response(renderLoginPage(), {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Robots-Tag": NOINDEX,
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      });
    }

    const privateHtml = (body) =>
      new Response(body, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Robots-Tag": NOINDEX,
          "Cache-Control": "private, no-cache, no-store, must-revalidate",
        },
      });

    // 첫 화면은 요약판(할일 진척·이월·저장소 상태). npm run scan이 만든다.
    if (url.pathname === "/" || url.pathname === "/summary") {
      return privateHtml(summaryHtml);
    }

    if (url.pathname === "/status.md") {
      return new Response(statusMd, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Robots-Tag": NOINDEX,
          "Cache-Control": "private, no-cache, no-store, must-revalidate",
        },
      });
    }

    if (url.pathname !== "/dashboard") {
      return new Response(null, { status: 302, headers: { Location: "/", "X-Robots-Tag": NOINDEX } });
    }

    // 전체 대시보드 — 우측 하단에 요약판·로그아웃 링크 주입
    let content = dashboardHtml;
    const logoutBtnHtml = `
    <div style="position: fixed; bottom: 16px; right: 16px; z-index: 9999; display: flex; gap: 6px;">
      <a href="/" style="display: inline-flex; align-items: center; gap: 6px; background: rgba(20,23,28,0.9); border: 1px solid #2a2f38; color: #e8a33d; font-size: 11px; padding: 6px 12px; border-radius: 8px; text-decoration: none; backdrop-filter: blur(8px);">
        <span>◐</span> 요약판
      </a>
      <a href="/logout" style="display: inline-flex; align-items: center; gap: 6px; background: rgba(20,23,28,0.9); border: 1px solid #2a2f38; color: #8b93a1; font-size: 11px; padding: 6px 12px; border-radius: 8px; text-decoration: none; backdrop-filter: blur(8px); transition: all 0.2s;" onmouseover="this.style.color='#f05d5e';this.style.borderColor='#f05d5e'" onmouseout="this.style.color='#8b93a1';this.style.borderColor='#2a2f38'">
        <span>🔒</span> 로그아웃
      </a>
    </div>`;

    if (content.includes("</body>")) {
      content = content.replace("</body>", `${logoutBtnHtml}</body>`);
    } else {
      content += logoutBtnHtml;
    }

    return privateHtml(content);
  },
};
