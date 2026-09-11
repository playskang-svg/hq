import dashboardHtml from "./hq-dashboard.html";
import linksHtml from "./links.html";
import summaryHtml from "./summary.html";
import statusMd from "./STATUS.md";

// 경영본부 화면은 workers.dev에서 바로 열리며 검색엔진에는 노출하지 않는다.
const NOINDEX = "noindex, nofollow, noarchive, nosnippet, noimageindex";

function htmlResponse(body) {
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": NOINDEX,
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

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

    if (url.pathname === "/" || url.pathname === "/summary") {
      return htmlResponse(summaryHtml);
    }

    if (url.pathname === "/links") {
      return htmlResponse(linksHtml);
    }

    if (url.pathname === "/status.md") {
      return new Response(statusMd, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Robots-Tag": NOINDEX,
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      });
    }

    if (url.pathname !== "/dashboard") {
      return new Response(null, {
        status: 302,
        headers: { Location: "/", "X-Robots-Tag": NOINDEX },
      });
    }

    const quickLinks = `
    <div style="position: fixed; bottom: 16px; right: 16px; z-index: 9999; display: flex; gap: 6px;">
      <a href="/" style="display: inline-flex; align-items: center; gap: 6px; background: rgba(20,23,28,0.9); border: 1px solid #2a2f38; color: #e8a33d; font-size: 11px; padding: 6px 12px; border-radius: 8px; text-decoration: none; backdrop-filter: blur(8px);">
        <span>◐</span> 요약판
      </a>
      <a href="/links" style="display: inline-flex; align-items: center; gap: 6px; background: rgba(20,23,28,0.9); border: 1px solid #2a2f38; color: #f0f1f3; font-size: 11px; padding: 6px 12px; border-radius: 8px; text-decoration: none; backdrop-filter: blur(8px);">
        <span>↗</span> 사이트
      </a>
    </div>`;

    const content = dashboardHtml.includes("</body>")
      ? dashboardHtml.replace("</body>", `${quickLinks}</body>`)
      : dashboardHtml + quickLinks;

    return htmlResponse(content);
  },
};
