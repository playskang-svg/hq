// 대표페이지(summary.html) 렌더러.
// 글보다 도형으로 읽히도록 만든다 — 지표는 차트와 표로 먼저 보이고,
// 자세한 내용은 카드를 눌렀을 때 모달로 나온다.
//
// 색은 dataviz 검증기(scripts/validate_palette.js)를 통과한 값만 쓴다.
//  · 사업부 5색  #3987e5,#d95926,#199e70,#c98500,#d55181 — 다크 표면에서 전 항목 통과
//  · 할일 4색   #0ca30c,#3987e5,#6b7280,#d03b3b — 인접쌍 기준 통과
//    (#6b7280은 "아직 손대지 않음"을 뜻하는 중립 회색이라 채도 하한에서 빠진다)
// 초록↔빨강은 색만으로는 적록색약이 구분하지 못하므로, 모든 조각에 글자와
// 기호를 같이 붙이고 표로도 같은 내용을 볼 수 있게 한다.

export const DIV_COLORS = ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181"];

const S = [
  ["done", "완료", "✓"],
  ["doing", "진행", "◐"],
  ["todo", "대기", "○"],
  ["carry", "이월", "↻"],
];

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

const pct = (n, tot) => (tot ? Math.round((n / tot) * 100) : 0);
const dd = (iso) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : "");

// 승인 상태는 고정 색이다. 지위를 나타내는 색이라 사업부 색과 섞어 쓰지 않는다.
function approvalTone(v) {
  if (/승인/.test(v)) return ["good", "✓"];
  if (/반려|위반/.test(v)) return ["critical", "✕"];
  if (/주의|검토/.test(v)) return ["warning", "!"];
  if (/준비/.test(v)) return ["info", "◐"];
  return ["idle", "○"];
}

export function renderHtml(d, DIVISIONS) {
  const t = d.todo;
  const b = d.business;

  const seg = (x, tot) =>
    S.filter(([k]) => x[k])
      .map(([k, label]) => `<span class="seg s-${k}" style="flex:${x[k]}" data-tip="${label} ${x[k]}건 · ${pct(x[k], tot)}%"></span>`)
      .join("");

  const R = 54;
  const C = 2 * Math.PI * R;
  const ring = t.total ? (t.done / t.total) * C : 0;

  const item = (x, extra = "") =>
    `<li><span class="ico i-${x.status}" aria-hidden="true">${S.find(([k]) => k === x.status)[2]}</span><span class="due">${dd(x.due)}</span><span class="txt">${esc(x.text)}${x.owner ? ` <em>@${esc(x.owner)}</em>` : ""}</span><span class="tag">${esc(DIVISIONS[x.div])}</span>${extra}</li>`;

  // ── 클릭했을 때 열릴 내용을 미리 만들어 둔다 ────────────
  const details = {};

  d.agents.list.forEach((a) => {
    details["agent:" + a.id] = {
      title: a.name,
      sub: `${a.platform} · ${a.statusLabel}`,
      summary: a.summary,
      chips: a.matches,
      blocks: [
        { title: "수행 규칙", items: a.rules },
        { title: "최근 성과", items: a.achievements },
      ],
    };
  });

  const divTasks = (key) => [...t.carryList, ...t.upcoming, ...t.doingList].filter((x) => x.div === key);

  t.byDivision.forEach((x) => {
    const rows = divTasks(x.key).map((y) => [dd(y.due) || "-", y.text, y.owner || "-", S.find(([k]) => k === y.status)[1]]);
    details["todo:" + x.key] = {
      title: x.name,
      sub: `할일 ${x.total}건 · 완료율 ${x.rate}%`,
      summary: `완료 ${x.done} · 진행 ${x.doing} · 대기 ${x.todo} · 이월 ${x.carry}`,
      rows: rows.length ? { head: ["기한", "할일", "담당", "상태"], body: rows } : null,
      blocks: rows.length ? [] : [{ title: "목록", items: ["표시할 할일이 없습니다."] }],
    };
  });

  d.repos.list.forEach((r) => {
    details["repo:" + r.name] = {
      title: r.name,
      sub: `${r.branch}${r.upstream ? " → " + r.upstream : " · 원격 없음"}`,
      summary: r.ok ? "커밋·푸시가 모두 정리돼 있습니다." : r.issues.join(" · "),
      chips: [`7일 커밋 ${r.commits7d}`, `미커밋 ${r.dirty}`, `미푸시 ${r.ahead}`, `뒤처짐 ${r.behind}`],
      blocks: [{ title: "마지막 커밋", items: [`${(r.lastCommitAt || "").slice(0, 10)} — ${r.lastCommitMsg || "-"}`] }],
    };
  });

  if (b) {
    b.divisions.forEach((dv) => {
      details["div:" + dv.id] = {
        title: `${dv.code} · ${dv.name}`,
        sub: dv.head,
        summary: `프로젝트 ${dv.total}건 · 팀 ${dv.teams.length}개`,
        rows: dv.projects.length
          ? { head: ["프로젝트", "상태", "비고"], body: dv.projects.map((p) => [p.name, p.status, p.note || "-"]) }
          : null,
        blocks: [{ title: "팀", items: dv.teams.map((tm) => `${tm.name} — ${tm.head}${tm.scope ? ` · ${tm.scope}` : ""}`) }],
      };
    });
    b.sites.forEach((st) => {
      details["site:" + st.domain] = {
        title: st.domain,
        sub: `${st.platform}${st.lastUpdated ? " · " + st.lastUpdated : ""}`,
        summary: `애드센스 ${st.approval} · ads.txt ${st.adsTxt}`,
        chips: [DIVISIONS[st.division] || "미분류"],
        blocks: st.note ? [{ title: "메모", items: [st.note] }] : [],
      };
    });
  }

  const detailsJson = JSON.stringify(details).replace(/</g, "\\u003c");

  // ── 조각들 ────────────────────────────────────────────
  const kpis = [
    { id: "sec:todo", big: t.rate + "%", label: "할일 완료율", sub: `${t.done}/${t.total}건`, tone: t.rate >= 60 ? "good" : t.carry ? "warning" : "info" },
    b && { id: "sec:div", big: b.projectTotal, label: "사업 프로젝트", sub: `${b.divisions.length}개 본부 · 팀 ${b.teamTotal}`, tone: "info" },
    b && { id: "sec:sites", big: b.sites.length, label: "운영 사이트", sub: `승인 ${b.sitesByApproval["승인됨"] || 0}건`, tone: "info" },
    { id: "sec:repos", big: `${d.repos.ok}/${d.repos.total}`, label: "저장소 정상", sub: `미커밋 ${d.repos.dirty} · 미푸시 ${d.repos.unpushed}`, tone: d.repos.ok === d.repos.total ? "good" : "warning" },
    { id: "sec:agents", big: d.agents.list.length, label: "에이전트", sub: `가동 ${d.agents.active} · 연결 ${d.agents.connected}`, tone: "info" },
  ].filter(Boolean);

  const kpiHtml = kpis
    .map(
      (k) =>
        `<button type="button" class="kpi" data-jump="${esc(k.id)}" data-tone="${k.tone}"><b>${esc(String(k.big))}</b><span class="kpi-label">${esc(k.label)}</span><span class="kpi-sub">${esc(k.sub)}</span></button>`
    )
    .join("");

  // 사업부별 프로젝트 — 가로 막대. 길이가 곧 건수다.
  const divMax = b ? Math.max(1, ...b.divisions.map((x) => x.total)) : 1;
  const divBars = b
    ? b.divisions
        .map((dv, i) => {
          const color = DIV_COLORS[i % DIV_COLORS.length];
          const parts = Object.entries(dv.byState);
          return `<button type="button" class="row-btn" data-detail="div:${esc(dv.id)}" aria-label="${esc(dv.name)} 프로젝트 ${dv.total}건 상세">
        <span class="row-name"><i class="swatch" style="background:${color}"></i>${esc(dv.name)}</span>
        <span class="row-bar"><span class="bar" style="width:${(dv.total / divMax) * 100}%;background:${color}" data-tip="${esc(dv.name)} ${dv.total}건 · ${parts.map(([k, v]) => k + " " + v).join(", ")}"></span></span>
        <span class="row-val"><b>${dv.total}</b><span class="row-sub">팀 ${dv.teams.length}</span></span>
      </button>`;
        })
        .join("")
    : "";

  const divTable = b
    ? `<table class="tbl"><caption class="sr-only">사업부별 프로젝트 수</caption><thead><tr><th>본부</th><th>프로젝트</th><th>진행</th><th>보류</th><th>팀</th></tr></thead><tbody>${b.divisions
        .map((dv) => `<tr><td>${esc(dv.name)}</td><td>${dv.total}</td><td>${dv.byState["진행"] || 0}</td><td>${dv.byState["보류"] || 0}</td><td>${dv.teams.length}</td></tr>`)
        .join("")}</tbody></table>`
    : "";

  // 저장소 활동 — 최근 7일 커밋 수 상위 12개.
  const topRepos = [...d.repos.list].sort((a, z) => z.commits7d - a.commits7d).slice(0, 12);
  const repoMax = Math.max(1, ...topRepos.map((r) => r.commits7d));
  const repoBars = topRepos
    .map(
      (r) => `<button type="button" class="row-btn" data-detail="repo:${esc(r.name)}" aria-label="${esc(r.name)} 저장소 상세">
      <span class="row-name"><i class="dot ${r.ok ? "s-done" : "s-carry"}" aria-hidden="true"></i>${esc(r.name)}</span>
      <span class="row-bar"><span class="bar" style="width:${(r.commits7d / repoMax) * 100}%;background:${r.ok ? "#199e70" : "#c98500"}" data-tip="${esc(r.name)} · 7일 커밋 ${r.commits7d}${r.ok ? "" : " · " + esc(r.issues.join(", "))}"></span></span>
      <span class="row-val"><b>${r.commits7d}</b><span class="row-sub">${r.ok ? "정상" : "확인"}</span></span>
    </button>`
    )
    .join("");

  const repoTable = `<table class="tbl"><caption class="sr-only">저장소 상태</caption><thead><tr><th>저장소</th><th>7일 커밋</th><th>미커밋</th><th>미푸시</th><th>상태</th></tr></thead><tbody>${[...d.repos.list]
    .sort((a, z) => a.ok - z.ok || z.commits7d - a.commits7d)
    .map((r) => `<tr><td>${esc(r.name)}</td><td>${r.commits7d}</td><td>${r.dirty}</td><td>${r.ahead}</td><td>${r.ok ? "정상" : esc(r.issues.join(" · "))}</td></tr>`)
    .join("")}</tbody></table>`;

  // 사이트 애드센스 승인 — 상태별 묶음.
  const siteGroups = b ? Object.entries(b.sitesByApproval).sort((a, z) => z[1] - a[1]) : [];
  const siteTotal = b ? b.sites.length : 0;
  const siteStack = siteGroups
    .map(([k, v]) => {
      const [tone, ico] = approvalTone(k);
      return `<span class="seg t-${tone}" style="flex:${v}" data-tip="${esc(k)} ${v}곳 · ${pct(v, siteTotal)}%"></span>`;
    })
    .join("");
  const siteLegend = siteGroups
    .map(([k, v]) => {
      const [tone, ico] = approvalTone(k);
      return `<span class="lg"><i class="t-${tone}" aria-hidden="true"></i>${ico} ${esc(k)} <b>${v}</b></span>`;
    })
    .join("");
  const siteTable = b
    ? `<table class="tbl"><caption class="sr-only">운영 사이트 애드센스 상태</caption><thead><tr><th>도메인</th><th>애드센스</th><th>ads.txt</th><th>본부</th><th>갱신</th></tr></thead><tbody>${b.sites
        .map((st) => {
          const [tone, ico] = approvalTone(st.approval);
          return `<tr class="click" data-detail="site:${esc(st.domain)}" tabindex="0" role="button" aria-label="${esc(st.domain)} 상세"><td>${esc(st.domain)}</td><td><span class="pill t-${tone}">${ico} ${esc(st.approval)}</span></td><td>${esc(st.adsTxt)}</td><td>${esc(DIVISIONS[st.division] || "미분류")}</td><td>${esc(st.lastUpdated || "-")}</td></tr>`;
        })
        .join("")}</tbody></table>`
    : "";

  const affTable = b
    ? `<table class="tbl"><caption class="sr-only">제휴 플랫폼</caption><thead><tr><th>플랫폼</th><th>비중</th><th>확인 방법</th><th>마지막 확인</th></tr></thead><tbody>${b.affiliates
        .map(
          (a) =>
            `<tr><td>${esc(a.name)}${a.watchClosely ? ' <span class="pill t-warning">! 주시</span>' : ""}</td><td>${a.priority === "main" ? "주력" : "보조"}</td><td>${esc(a.checkMethod || "-")}</td><td>${esc(a.lastChecked || "-")}</td></tr>`
        )
        .join("")}</tbody></table>`
    : "";

  const logHtml = b
    ? `<ol class="timeline">${b.logs
        .map((l) => `<li><span class="tl-date">${esc(l.date.slice(5))}</span><span class="tl-txt">${esc(l.text)}</span></li>`)
        .join("")}</ol>`
    : "";

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">
<title>애드블스 경영본부</title>
<style>
  :root {
    color-scheme: dark;
    --bg: #14171c; --panel: #1b1f26; --panel2: #20252d; --line: #2a2f38;
    --text: #e9eaec; --dim: #8b93a1; --amber: #e8a33d;
    --done: #0ca30c; --doing: #3987e5; --todo: #6b7280; --carry: #d03b3b;
    --good: #0ca30c; --warning: #fab219; --critical: #d03b3b; --info: #3987e5; --idle: #6b7280;
    --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text); font: 14px/1.5 var(--sans); }
  .wrap { max-width: 900px; margin: 0 auto; padding: 0 16px 48px; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

  header { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 20px 0 14px; border-bottom: 1px solid var(--line); }
  .mark { font: 700 12px var(--mono); letter-spacing: .04em; color: var(--amber); border: 1px solid var(--amber); border-radius: 4px; padding: 3px 6px; }
  header h1 { font-size: 17px; margin: 0 0 2px; }
  header .sub { margin: 0; font-size: 12.5px; color: var(--dim); }
  header nav { margin-left: auto; display: flex; gap: 6px; flex-wrap: wrap; }
  header nav a { color: var(--dim); font-size: 12px; text-decoration: none; border: 1px solid var(--line); border-radius: 8px; padding: 6px 10px; }
  header nav a.primary { color: var(--amber); border-color: var(--amber); }

  section { margin: 22px 0 0; }
  h2 { font-size: 13px; margin: 0 0 10px; display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
  h2 small { font-weight: 400; color: var(--dim); font-size: 11.5px; }
  .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 14px; }

  /* KPI — 숫자가 먼저 읽히고, 누르면 해당 구역으로 간다 */
  .kpi-row { display: grid; grid-template-columns: repeat(5, minmax(0,1fr)); gap: 8px; margin-top: 16px; }
  .kpi { text-align: left; background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 12px 11px; cursor: pointer; font: inherit; color: inherit; display: block; }
  .kpi:hover, .kpi:focus-visible { border-color: var(--amber); outline: none; }
  .kpi b { display: block; font: 700 22px/1.1 var(--mono); letter-spacing: -.02em; }
  .kpi[data-tone="good"] b { color: var(--good); }
  .kpi[data-tone="warning"] b { color: var(--warning); }
  .kpi[data-tone="info"] b { color: var(--text); }
  .kpi-label { display: block; font-size: 12px; margin-top: 5px; }
  .kpi-sub { display: block; font-size: 11px; color: var(--dim); margin-top: 2px; }

  /* 도넛 + 조각막대 */
  .hero { display: flex; gap: 18px; align-items: center; flex-wrap: wrap; }
  .ring { position: relative; width: 132px; height: 132px; flex-shrink: 0; }
  .ring .val { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; }
  .ring .val b { display: block; font: 700 26px var(--mono); }
  .ring .val span { font-size: 11px; color: var(--dim); }
  .tiles { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 8px; flex: 1; min-width: 240px; }
  .tile { background: var(--panel2); border: 1px solid var(--line); border-radius: 8px; padding: 9px 10px; }
  .tile b { display: block; font: 700 17px var(--mono); }
  .tile span { font-size: 11px; color: var(--dim); display: flex; align-items: center; gap: 5px; margin-top: 2px; }

  .stack { display: flex; gap: 2px; height: 14px; border-radius: 4px; overflow: hidden; margin: 12px 0 8px; }
  .stack.big { height: 18px; }
  .seg { display: block; border-radius: 3px; }
  .s-done { background: var(--done); } .s-doing { background: var(--doing); }
  .s-todo { background: var(--todo); } .s-carry { background: var(--carry); }
  .t-good { background: var(--good); } .t-warning { background: var(--warning); }
  .t-critical { background: var(--critical); } .t-info { background: var(--info); } .t-idle { background: var(--idle); }

  .legend { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 11.5px; color: var(--dim); }
  .legend i, .lg i { display: inline-block; width: 9px; height: 9px; border-radius: 2px; margin-right: 5px; vertical-align: -1px; }
  .lg { display: inline-flex; align-items: center; margin-right: 14px; font-size: 11.5px; color: var(--dim); }
  .lg b { color: var(--text); margin-left: 4px; font-family: var(--mono); }

  /* 가로 막대 한 줄 = 버튼 */
  .row-btn { display: grid; grid-template-columns: 150px 1fr 66px; align-items: center; gap: 10px; width: 100%; background: none; border: 0; border-bottom: 1px solid var(--line); padding: 8px 2px; cursor: pointer; font: inherit; color: inherit; text-align: left; }
  .row-btn:last-child { border-bottom: 0; }
  .row-btn:hover, .row-btn:focus-visible { background: var(--panel2); outline: none; }
  .row-name { font-size: 12.5px; display: flex; align-items: center; gap: 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .swatch { width: 9px; height: 9px; border-radius: 2px; flex-shrink: 0; }
  .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .row-bar { height: 12px; background: var(--panel2); border-radius: 4px; overflow: hidden; }
  .bar { display: block; height: 100%; border-radius: 0 4px 4px 0; min-width: 3px; }
  .row-val { text-align: right; }
  .row-val b { font: 700 13px var(--mono); }
  .row-sub { display: block; font-size: 10.5px; color: var(--dim); }

  /* 표 */
  .tbl { width: 100%; border-collapse: collapse; font-size: 12px; }
  .tbl th { text-align: left; color: var(--dim); font-weight: 500; font-size: 11px; padding: 6px 8px; border-bottom: 1px solid var(--line); white-space: nowrap; }
  .tbl td { padding: 7px 8px; border-bottom: 1px solid var(--line); vertical-align: top; }
  .tbl tr:last-child td { border-bottom: 0; }
  .tbl tr.click { cursor: pointer; }
  .tbl tr.click:hover, .tbl tr.click:focus-visible { background: var(--panel2); outline: none; }
  .scroll-x { overflow-x: auto; }
  .pill { display: inline-block; font-size: 10.5px; border-radius: 4px; padding: 1px 6px; color: #10131a; font-weight: 600; white-space: nowrap; }

  /* 접었다 펴는 자리 */
  details.more { margin-top: 10px; }
  details.more > summary { cursor: pointer; font-size: 11.5px; color: var(--dim); list-style: none; padding: 6px 0; }
  details.more > summary::-webkit-details-marker { display: none; }
  details.more > summary::before { content: "▸ "; }
  details.more[open] > summary::before { content: "▾ "; }
  details.more > summary:hover { color: var(--amber); }

  ul.list { list-style: none; margin: 0; padding: 0; }
  ul.list li { display: flex; align-items: center; gap: 8px; padding: 7px 2px; border-bottom: 1px solid var(--line); font-size: 12.5px; }
  ul.list li:last-child { border-bottom: 0; }
  .ico { width: 14px; text-align: center; flex-shrink: 0; }
  .i-done { color: var(--done); } .i-doing { color: var(--doing); } .i-todo { color: var(--dim); } .i-carry { color: var(--carry); }
  .due { font: 11px var(--mono); color: var(--dim); flex-shrink: 0; width: 34px; }
  .txt { flex: 1; }
  .txt em { color: var(--dim); font-style: normal; font-size: 11px; white-space: nowrap; }
  .tag { font-size: 10.5px; color: var(--dim); border: 1px solid var(--line); border-radius: 4px; padding: 1px 6px; flex-shrink: 0; }
  .late { font: 11px var(--mono); color: var(--text); border: 1px solid var(--carry); border-radius: 4px; padding: 1px 6px; flex-shrink: 0; }
  .empty { color: var(--dim); font-size: 12px; margin: 4px 0; }

  .timeline { list-style: none; margin: 0; padding: 0 0 0 12px; border-left: 1px solid var(--line); }
  .timeline li { position: relative; padding: 0 0 12px 12px; font-size: 12.5px; }
  .timeline li::before { content: ""; position: absolute; left: -17px; top: 6px; width: 7px; height: 7px; border-radius: 50%; background: var(--line); }
  .tl-date { font: 11px var(--mono); color: var(--amber); margin-right: 8px; }

  .agent-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 8px; }
  .agent-card { text-align: left; background: var(--panel2); border: 1px solid var(--line); border-radius: 8px; padding: 11px; cursor: pointer; font: inherit; color: inherit; }
  .agent-card:hover, .agent-card:focus-visible { border-color: var(--amber); outline: none; }
  .agent-name { display: block; font-size: 12.5px; font-weight: 600; }
  .agent-platform { display: block; font-size: 10.5px; color: var(--dim); margin-top: 1px; }
  .agent-status { display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; color: var(--dim); margin-top: 7px; }
  .agent-status::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--todo); }
  .agent-status[data-status="active"]::before { background: var(--done); }
  .agent-status[data-status="ready"]::before { background: var(--doing); }
  .agent-status[data-status="busy"]::before { background: var(--carry); }

  #tip { position: fixed; pointer-events: none; background: #0e1014; border: 1px solid var(--line); color: var(--text); font-size: 12px; padding: 5px 9px; border-radius: 6px; opacity: 0; transition: opacity .1s; z-index: 30; max-width: 260px; }

  dialog { border: 1px solid var(--line); background: var(--panel); color: var(--text); border-radius: 12px; padding: 0; max-width: 560px; width: calc(100% - 32px); }
  dialog::backdrop { background: rgba(6,8,11,.72); }
  .modal-inner { padding: 16px; }
  .modal-head { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; }
  .modal-title { font-size: 15px; margin: 0; }
  .modal-sub { font-size: 11.5px; color: var(--dim); margin-top: 3px; }
  .modal-close { background: none; border: 1px solid var(--line); color: var(--dim); border-radius: 6px; font-size: 11px; padding: 4px 9px; cursor: pointer; }
  .modal-close:hover { color: var(--text); border-color: var(--amber); }
  .modal-summary { color: var(--dim); margin: 12px 0; font-size: 12.5px; }
  .modal-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 12px; }
  .modal-chip { font-size: 10.5px; color: var(--dim); border: 1px solid var(--line); border-radius: 4px; padding: 2px 7px; }
  .modal-block { border-top: 1px solid var(--line); padding-top: 10px; margin-top: 10px; }
  .modal-block h3 { margin: 0 0 7px; font-size: 11.5px; color: var(--amber); }
  .modal-block ul { margin: 0; padding-left: 17px; }
  .modal-block li { margin: 5px 0; font-size: 12.5px; }

  @media (max-width: 720px) {
    .kpi-row { grid-template-columns: repeat(2, minmax(0,1fr)); }
    .row-btn { grid-template-columns: 104px 1fr 54px; gap: 8px; }
    .tiles { grid-template-columns: repeat(2, minmax(0,1fr)); }
    .ring { margin: 0 auto; }
    header nav { margin-left: 0; width: 100%; }
  }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <span class="mark">HQ</span>
    <div><h1>애드블스 경영본부</h1><p class="sub">스캔 ${esc(d.scannedAt)} · 오늘 ${esc(d.today)}</p></div>
    <nav>
      <a class="primary" href="/dashboard">편집 대시보드 →</a>
      <a href="/links">사이트 바로가기</a>
      <a href="https://admin-autoposting.onrender.com/" target="_blank" rel="noopener">자동포스팅 관리자 ↗</a>
    </nav>
  </header>

  <div class="kpi-row">${kpiHtml}</div>

  <section id="sec:todo" aria-label="할일 진척">
    <h2>할일 진척 <small>TODO.md · ${t.total}건</small></h2>
    <div class="panel">
      <div class="hero">
        <div class="ring" role="img" aria-label="완료율 ${t.rate}퍼센트, 완료 ${t.done}건 중 전체 ${t.total}건">
          <svg width="132" height="132" viewBox="0 0 132 132">
            <circle cx="66" cy="66" r="${R}" fill="none" stroke="#2a2f38" stroke-width="12"/>
            ${ring ? `<circle cx="66" cy="66" r="${R}" fill="none" stroke="var(--done)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${ring.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 66 66)"/>` : ""}
          </svg>
          <div class="val"><b>${t.rate}%</b><span>완료 ${t.done}/${t.total}</span></div>
        </div>
        <div class="tiles">
          ${S.map(([k, label, ico]) => `<div class="tile"><b>${t[k]}</b><span><i class="dot s-${k}"></i>${ico} ${label}</span></div>`).join("")}
        </div>
      </div>
      ${t.total ? `<div class="stack big" role="img" aria-label="${S.map(([k, l]) => `${l} ${t[k]}건`).join(", ")}">${seg(t, t.total)}</div>` : ""}
      <div class="legend">${S.map(([k, label, ico]) => `<span><i class="s-${k}"></i>${ico} ${label} ${t[k]}건 (${pct(t[k], t.total)}%)</span>`).join("")}</div>
    </div>
  </section>

  <section aria-label="본부별 할일 진행">
    <h2>본부별 진행 <small>누르면 그 본부 할일이 열립니다</small></h2>
    <div class="panel">
      ${t.byDivision.length
        ? t.byDivision
            .map(
              (x) => `<button type="button" class="row-btn" data-detail="todo:${esc(x.key)}" aria-label="${esc(x.name)} 완료율 ${x.rate}퍼센트 상세">
        <span class="row-name">${esc(x.name)}</span>
        <span class="row-bar"><span class="stack" style="margin:0;height:12px;border-radius:4px">${seg(x, x.total)}</span></span>
        <span class="row-val"><b>${x.rate}%</b><span class="row-sub">${x.done}/${x.total}</span></span>
      </button>`
            )
            .join("")
        : `<p class="empty">TODO.md에 할일이 없습니다.</p>`}
      <div class="legend" style="margin-top:10px">${S.map(([k, label, ico]) => `<span><i class="s-${k}"></i>${ico} ${label}</span>`).join("")}</div>
    </div>
  </section>

  <section aria-label="이월과 다가오는 일">
    <h2><span class="i-carry">↻</span> 이월 ${t.carryList.length}건 · 다가오는 7일 ${t.upcoming.length}건</h2>
    <div class="panel">
      ${t.carryList.length ? `<ul class="list">${t.carryList.map((x) => item(x, x.overdue ? `<span class="late">${x.overdue}일 지남</span>` : `<span class="late">넘김</span>`)).join("")}</ul>` : `<p class="empty">밀린 일이 없습니다.</p>`}
      <details class="more"><summary>다가오는 7일 ${t.upcoming.length}건${t.doingList.length ? ` · 그 밖에 진행 중 ${t.doingList.length}건` : ""}</summary>
        ${t.upcoming.length ? `<ul class="list">${t.upcoming.map((x) => item(x)).join("")}</ul>` : `<p class="empty">7일 안에 기한인 일이 없습니다.</p>`}
        ${t.doingList.length ? `<ul class="list">${t.doingList.map((x) => item(x)).join("")}</ul>` : ""}
      </details>
    </div>
  </section>
${b ? `
  <section id="sec:div" aria-label="사업부와 프로젝트">
    <h2>사업부 · 프로젝트 <small>${b.divisions.length}개 본부 · 프로젝트 ${b.projectTotal}건 · 팀 ${b.teamTotal}개</small></h2>
    <div class="panel">
      ${divBars}
      <div class="legend" style="margin-top:10px">${Object.entries(b.projectByState).map(([k, v]) => `<span>${esc(k)} ${v}건</span>`).join("")}</div>
      <details class="more"><summary>표로 보기</summary><div class="scroll-x">${divTable}</div></details>
    </div>
  </section>

  <section id="sec:sites" aria-label="운영 사이트">
    <h2>운영 사이트 <small>${b.sites.length}곳 · 애드센스 상태</small></h2>
    <div class="panel">
      <div class="stack big" role="img" aria-label="${siteGroups.map(([k, v]) => `${k} ${v}곳`).join(", ")}">${siteStack}</div>
      <div style="margin-bottom:6px">${siteLegend}</div>
      <div class="scroll-x">${siteTable}</div>
    </div>
  </section>

  <section aria-label="제휴 플랫폼">
    <h2>제휴 플랫폼 <small>${b.affiliates.length}곳 · 주력 ${b.affiliates.filter((a) => a.priority === "main").length}</small></h2>
    <div class="panel"><details class="more" open><summary>목록 보기</summary><div class="scroll-x">${affTable}</div></details></div>
  </section>
` : ""}
  <section id="sec:repos" aria-label="저장소 활동">
    <h2>저장소 활동 <small>최근 7일 커밋 · 상위 ${topRepos.length}개 / 전체 ${d.repos.total}개</small></h2>
    <div class="panel">
      ${repoBars}
      <div class="legend" style="margin-top:10px"><span><i class="s-done"></i>✓ 정상 ${d.repos.ok}</span><span><i class="s-carry"></i>! 확인 필요 ${d.repos.total - d.repos.ok}</span><span>미커밋 ${d.repos.dirty}</span><span>미푸시 ${d.repos.unpushed}</span></div>
      <details class="more"><summary>전체 ${d.repos.total}개 표로 보기</summary><div class="scroll-x">${repoTable}</div></details>
    </div>
  </section>

  <section id="sec:agents" aria-label="에이전트">
    <h2>에이전트 <small>${d.agents.list.length}개 주체 · ${esc(d.agents.updatedAt)}</small></h2>
    <div class="panel">
      <div class="agent-grid">
        ${d.agents.list
          .map(
            (a) => `<button type="button" class="agent-card" data-detail="agent:${esc(a.id)}" aria-label="${esc(a.name)} 규칙과 성과 보기"><span class="agent-name">${esc(a.name)}</span><span class="agent-platform">${esc(a.platform)}</span><span class="agent-status" data-status="${esc(a.status)}">${esc(a.statusLabel)}</span></button>`
          )
          .join("")}
      </div>
    </div>
  </section>
${b ? `
  <section aria-label="최근 진행기록">
    <h2>최근 진행기록 <small>${b.logTotal}건 중 ${b.logs.length}건</small></h2>
    <div class="panel"><details class="more"><summary>기록 펼치기</summary>${logHtml}</details></div>
  </section>
` : ""}
  <section aria-label="메모리 사본">
    <h2>에이전트 메모리 사본 <small>mirror/</small></h2>
    <div class="panel" style="font-size:12px;color:var(--dim)">
      ${d.mirrors.map((m) => `${esc(m.label)} ${m.files}개 (${esc(m.latest || "-")})`).join(" · ")}<br>
      ChatGPT 앱의 저장된 메모리는 OpenAI 서버에만 있어 포함되지 않습니다.${d.pendingReports ? `<br>안티그래비티 미처리 보고 ${d.pendingReports}건` : ""}<br>
      할일은 <code>hq/TODO.md</code>에서 고칩니다 — <code>[ ]</code> 대기 · <code>[~]</code> 진행 · <code>[x]</code> 완료 · <code>[&gt;]</code> 넘김.
    </div>
  </section>
</div>

<div id="tip" role="tooltip"></div>
<dialog id="modal" aria-labelledby="modalTitle">
  <div class="modal-inner">
    <div class="modal-head">
      <div><h2 class="modal-title" id="modalTitle"></h2><div class="modal-sub" id="modalSub"></div></div>
      <button type="button" class="modal-close" id="modalClose">닫기</button>
    </div>
    <p class="modal-summary" id="modalSummary"></p>
    <div class="modal-chips" id="modalChips"></div>
    <div id="modalBody"></div>
  </div>
</dialog>

<script>
(function () {
  var DETAILS = ${detailsJson};

  var tip = document.getElementById("tip");
  document.addEventListener("pointermove", function (e) {
    var el = e.target.closest ? e.target.closest("[data-tip]") : null;
    if (!el) { tip.style.opacity = 0; return; }
    tip.textContent = el.dataset.tip;
    tip.style.left = Math.min(e.clientX + 12, innerWidth - tip.offsetWidth - 8) + "px";
    tip.style.top = Math.max(8, e.clientY - 34) + "px";
    tip.style.opacity = 1;
  });
  document.addEventListener("pointerleave", function () { tip.style.opacity = 0; });
  addEventListener("scroll", function () { tip.style.opacity = 0; }, { passive: true });

  var modal = document.getElementById("modal");
  var body = document.getElementById("modalBody");

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function open(key) {
    var d = DETAILS[key];
    if (!d) return;
    document.getElementById("modalTitle").textContent = d.title || "";
    document.getElementById("modalSub").textContent = d.sub || "";
    document.getElementById("modalSummary").textContent = d.summary || "";
    var chips = document.getElementById("modalChips");
    chips.replaceChildren.apply(chips, (d.chips || []).map(function (c) { return el("span", "modal-chip", c); }));

    var parts = [];
    if (d.rows) {
      var wrap = el("div", "modal-block");
      wrap.appendChild(el("h3", null, "목록"));
      var sc = el("div", "scroll-x");
      var table = el("table", "tbl");
      var thead = el("thead");
      var hr = el("tr");
      d.rows.head.forEach(function (h) { hr.appendChild(el("th", null, h)); });
      thead.appendChild(hr);
      table.appendChild(thead);
      var tb = el("tbody");
      d.rows.body.forEach(function (r) {
        var tr = el("tr");
        r.forEach(function (c) { tr.appendChild(el("td", null, c)); });
        tb.appendChild(tr);
      });
      table.appendChild(tb);
      sc.appendChild(table);
      wrap.appendChild(sc);
      parts.push(wrap);
    }
    (d.blocks || []).forEach(function (bl) {
      if (!bl.items || !bl.items.length) return;
      var wrap = el("div", "modal-block");
      wrap.appendChild(el("h3", null, bl.title));
      var ul = el("ul");
      bl.items.forEach(function (it) { ul.appendChild(el("li", null, it)); });
      wrap.appendChild(ul);
      parts.push(wrap);
    });
    body.replaceChildren.apply(body, parts);
    modal.showModal();
  }

  document.addEventListener("click", function (e) {
    var hit = e.target.closest("[data-detail]");
    if (hit) { open(hit.dataset.detail); return; }
    var jump = e.target.closest("[data-jump]");
    if (jump) {
      var id = jump.dataset.jump;
      if (DETAILS[id]) { open(id); return; }
      var target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var hit = e.target.closest ? e.target.closest("tr.click[data-detail]") : null;
    if (hit) { e.preventDefault(); open(hit.dataset.detail); }
  });
  document.getElementById("modalClose").addEventListener("click", function () { modal.close(); });
  modal.addEventListener("click", function (e) { if (e.target === modal) modal.close(); });
})();
</script>
</body>
</html>
`;
}
