#!/usr/bin/env node
// 경영본부 스캔 — ~/dev 전 저장소 상태, TODO.md 진척, 에이전트 메모리를 읽어
// status.json · STATUS.md · summary.html을 만들고 메모리 사본을 mirror/에 둔다.
// 맥이 꺼져 있어도 GitHub(STATUS.md)와 workers.dev(summary.html)에서 보이게 하려는 것.
//
//   node scripts/scan.mjs           생성만
//   node scripts/scan.mjs --fetch   저장소마다 git fetch 후 앞섬/뒤처짐 계산 (느림, 네트워크)

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HQ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEV = path.resolve(HQ, "..");
const HOME = os.homedir();
const FETCH = process.argv.includes("--fetch");
const GITHUB_MODE = process.argv.includes("--github");

function readPreviousData() {
  try {
    return JSON.parse(fs.readFileSync(path.join(HQ, "status.json"), "utf8"));
  } catch {
    return null;
  }
}

const previousData = readPreviousData();

const GITHUB_REPO_ALIASES = {
  batterycall: "baro-battery",
  gajun: "gajun-onesearch",
  jeakyung: "jeakyung-assets",
  landingpage: "landing.bizhelp",
  "pet.tipspidia": "pet-tipspedia",
  suriwiki: "rsuri",
  "tipspidea/sunmool": "sunmool",
  "tipspidea/tipspedia_main": "tipspedia",
};

const DIVISIONS = {
  rev: "온라인 수익화",
  site: "사이트 제작",
  con: "콘텐츠",
  mkt: "마케팅",
  log: "재경물류",
  hq: "경영본부",
  "": "미분류",
};

const MIRRORS = [
  { name: "claude-memory", label: "Claude 메모리", src: path.join(HOME, ".claude/projects/-Users-sgk-dev/memory"), pick: (f) => f.endsWith(".md") },
  { name: "codex-memory", label: "Codex(ChatGPT) 메모리", src: path.join(HOME, ".codex/memories"), pick: (f) => f === "MEMORY.md" || f === "memory_summary.md" },
  { name: "antigravity-rules", label: "안티그래비티 규칙", src: path.join(HOME, ".gemini/config/rules"), pick: (f) => f.endsWith(".md") },
];

// 메모리에 토큰이 섞여 들어가도 저장소로 새지 않게 한 번 더 거른다.
const SECRET_RE = /\b(sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{12,}|AIza[A-Za-z0-9_-]{20,}|xox[bp]-[A-Za-z0-9-]{10,}|EAA[A-Za-z0-9]{30,})\b/g;

const now = new Date();
const kst = (d) => new Date(d.getTime() + 9 * 3600e3);
const todayISO = kst(now).toISOString().slice(0, 10);
const stamp = kst(now).toISOString().slice(0, 16).replace("T", " ");

function git(dir, args) {
  try {
    return execFileSync("git", ["-C", dir, "--no-optional-locks", ...args], {
      encoding: "utf8",
      timeout: FETCH ? 30000 : 8000,
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

// ── 저장소 ──────────────────────────────────────────────
function findRepos() {
  const out = [];
  const walk = (dir, depth) => {
    if (fs.existsSync(path.join(dir, ".git"))) return out.push(dir);
    if (depth === 0) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith(".") || e.name === "node_modules") continue;
      walk(path.join(dir, e.name), depth - 1);
    }
  };
  for (const e of fs.readdirSync(DEV, { withFileTypes: true })) {
    if (e.isDirectory() && !e.name.startsWith(".")) walk(path.join(DEV, e.name), 2);
  }
  return out.sort();
}

function scanRepo(dir) {
  if (FETCH) git(dir, ["fetch", "--quiet"]);
  const st = git(dir, ["status", "--porcelain=v2", "--branch"]) ?? "";
  const lines = st.split("\n").filter(Boolean);
  const head = lines.find((l) => l.startsWith("# branch.head "))?.slice(14) ?? "?";
  const upstream = lines.find((l) => l.startsWith("# branch.upstream "))?.slice(18) ?? null;
  const ab = lines.find((l) => l.startsWith("# branch.ab "))?.match(/\+(\d+) -(\d+)/);
  const dirty = lines.filter((l) => !l.startsWith("#")).length;
  const [lastAt, ...subj] = (git(dir, ["log", "-1", "--format=%cI%x09%s"]) ?? "").split("\t");
  const week = Number(git(dir, ["rev-list", "--count", "--since=7.days", "HEAD"]) ?? 0);
  const ahead = ab ? Number(ab[1]) : 0;
  const behind = ab ? Number(ab[2]) : 0;
  const issues = [];
  if (!upstream) issues.push("원격 없음");
  if (dirty) issues.push(`미커밋 ${dirty}`);
  if (ahead) issues.push(`미푸시 ${ahead}`);
  if (behind) issues.push(`뒤처짐 ${behind}`);
  return {
    name: path.relative(DEV, dir),
    branch: head,
    upstream,
    dirty,
    ahead,
    behind,
    lastCommitAt: lastAt || null,
    lastCommitMsg: subj.join("\t") || null,
    commits7d: week,
    issues,
    ok: issues.length === 0,
  };
}

async function githubApi(pathname) {
  const token = process.env.HQ_AGENT_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GitHub API token missing (HQ_AGENT_TOKEN or GITHUB_TOKEN)");
  const response = await fetch(`https://api.github.com${pathname}`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "adbles-hq-agent",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!response.ok) throw new Error(`GitHub API ${response.status}: ${pathname}`);
  return response.json();
}

async function scanGitHubRepos() {
  const owner = process.env.HQ_GITHUB_OWNER || process.env.GITHUB_REPOSITORY_OWNER || "playskang-svg";
  const visible = new Map();

  // The built-in Actions token may only see this repository. The public endpoint
  // fills in public repositories; HQ_AGENT_TOKEN unlocks every private repository.
  try {
    for (let page = 1; page <= 10; page++) {
      const pageItems = await githubApi(`/user/repos?affiliation=owner&sort=full_name&per_page=100&page=${page}`);
      pageItems.filter((r) => r.owner?.login === owner).forEach((r) => visible.set(r.full_name, r));
      if (pageItems.length < 100) break;
    }
  } catch (error) {
    console.warn(`[scan] 전체 저장소 API 제한: ${error.message}`);
  }
  for (let page = 1; page <= 10; page++) {
    const pageItems = await githubApi(`/users/${owner}/repos?type=owner&sort=full_name&per_page=100&page=${page}`);
    pageItems.forEach((r) => visible.set(r.full_name, r));
    if (pageItems.length < 100) break;
  }
  if (process.env.GITHUB_REPOSITORY) {
    const current = await githubApi(`/repos/${process.env.GITHUB_REPOSITORY}`);
    visible.set(current.full_name, current);
  }

  const since = new Date(Date.now() - 7 * 86400e3).toISOString();
  const scanned = await Promise.all([...visible.values()].map(async (repo) => {
    const issues = [];
    if (repo.archived) issues.push("보관됨");
    if (repo.disabled) issues.push("비활성");
    let commits = [];
    try {
      commits = await githubApi(`/repos/${repo.full_name}/commits?sha=${encodeURIComponent(repo.default_branch)}&since=${encodeURIComponent(since)}&per_page=100`);
    } catch {
      issues.push("커밋 조회 실패");
    }
    const latest = commits[0];
    return {
      name: repo.name,
      branch: repo.default_branch || "?",
      upstream: repo.default_branch ? `origin/${repo.default_branch}` : null,
      dirty: 0,
      ahead: 0,
      behind: 0,
      lastCommitAt: latest?.commit?.committer?.date || repo.pushed_at || null,
      lastCommitMsg: latest?.commit?.message?.split("\n", 1)[0] || null,
      commits7d: commits.length,
      issues,
      ok: issues.length === 0,
      source: "github",
    };
  }));

  // Never erase private/local-only projects just because a restricted Actions
  // token cannot see them. Keep their last snapshot and make the limitation clear.
  const knownNames = new Set(scanned.map((r) => r.name.toLowerCase()));
  for (const old of previousData?.repos?.list || []) {
    const oldName = old.name.toLowerCase();
    if (knownNames.has(oldName) || knownNames.has(GITHUB_REPO_ALIASES[oldName])) continue;
    scanned.push({
      ...old,
      issues: ["GitHub API 접근 없음 · 이전 스냅샷"],
      ok: false,
      source: "snapshot",
    });
  }
  return scanned.sort((a, b) => a.name.localeCompare(b.name));
}

// ── TODO.md ─────────────────────────────────────────────
function parseDue(s) {
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const [m, d] = s.split("/").map(Number);
  return `${todayISO.slice(0, 4)}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function parseTodo() {
  const file = path.join(HQ, "TODO.md");
  if (!fs.existsSync(file)) return [];
  const items = [];
  const re = /^\s*[-*]\s+\[([ x~>\-])\]\s+(?:(\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2})\s+)?(?:#(\w+)\s+)?(.+?)(?:\s+@(\S+))?\s*$/i;
  let fenced = false; // 사용법 예시(코드블록) 안의 줄은 할일로 세지 않는다
  fs.readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    if (line.trimStart().startsWith("```")) fenced = !fenced;
    const m = !fenced && line.match(re);
    if (!m) return;
    const mark = m[1].toLowerCase();
    const due = parseDue(m[2]);
    let status = { x: "done", "~": "doing", " ": "todo", ">": "carry", "-": "cancel" }[mark];
    if ((status === "todo" || status === "doing") && due && due < todayISO) status = "carry";
    const div = (m[3] || "").toLowerCase();
    items.push({ line: i + 1, status, due, div: DIVISIONS[div] !== undefined ? div : "", text: m[4], owner: m[5] || null });
  });
  return items;
}

function tally(items) {
  const t = { done: 0, doing: 0, todo: 0, carry: 0 };
  for (const it of items) if (t[it.status] !== undefined) t[it.status]++;
  t.total = t.done + t.doing + t.todo + t.carry;
  t.rate = t.total ? Math.round((t.done / t.total) * 100) : 0;
  return t;
}

const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400e3);

// ── 메모리 사본 ─────────────────────────────────────────
function mirror() {
  if (GITHUB_MODE) return previousData?.mirrors || [];
  const root = path.join(HQ, "mirror");
  fs.rmSync(root, { recursive: true, force: true });
  return MIRRORS.map((m) => {
    if (!fs.existsSync(m.src)) return { ...m, files: 0, latest: null };
    const dst = path.join(root, m.name);
    fs.mkdirSync(dst, { recursive: true });
    let files = 0;
    let latest = 0;
    for (const f of fs.readdirSync(m.src)) {
      const p = path.join(m.src, f);
      if (!fs.statSync(p).isFile() || !m.pick(f)) continue;
      fs.writeFileSync(path.join(dst, f), fs.readFileSync(p, "utf8").replace(SECRET_RE, "[REDACTED]"));
      files++;
      latest = Math.max(latest, fs.statSync(p).mtimeMs);
    }
    return { name: m.name, label: m.label, files, latest: latest ? kst(new Date(latest)).toISOString().slice(0, 16).replace("T", " ") : null };
  });
}

function pendingReports() {
  try {
    return JSON.parse(fs.readFileSync(path.join(HQ, "antigravity-hq-updates.json"), "utf8")).length;
  } catch {
    return 0;
  }
}

// ── 조립 ────────────────────────────────────────────────
const repos = GITHUB_MODE ? await scanGitHubRepos() : findRepos().map(scanRepo);
const todos = parseTodo();
const active = todos.filter((t) => t.status !== "cancel");
const byDiv = Object.keys(DIVISIONS)
  .map((k) => ({ key: k, name: DIVISIONS[k], ...tally(active.filter((t) => t.div === k)) }))
  .filter((d) => d.total > 0);
const carry = active
  .filter((t) => t.status === "carry")
  .map((t) => ({ ...t, overdue: t.due ? daysBetween(t.due, todayISO) : null }))
  .sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
const weekEnd = new Date(new Date(todayISO).getTime() + 7 * 86400e3).toISOString().slice(0, 10);
const upcoming = active
  .filter((t) => (t.status === "todo" || t.status === "doing") && t.due && t.due <= weekEnd)
  .sort((a, b) => a.due.localeCompare(b.due));
const doing = active.filter((t) => t.status === "doing" && !(t.due && t.due <= weekEnd));
const mirrors = mirror();

const data = {
  scannedAt: stamp + " KST",
  today: todayISO,
  todo: { ...tally(active), byDivision: byDiv, carryList: carry, upcoming, doingList: doing },
  repos: {
    total: repos.length,
    ok: repos.filter((r) => r.ok).length,
    dirty: repos.filter((r) => r.dirty).length,
    unpushed: repos.filter((r) => r.ahead).length,
    behind: repos.filter((r) => r.behind).length,
    noRemote: repos.filter((r) => !r.upstream).length,
    fetched: FETCH || GITHUB_MODE,
    source: GITHUB_MODE ? "github" : "local",
    list: repos,
  },
  mirrors,
  pendingReports: pendingReports(),
};

fs.writeFileSync(path.join(HQ, "status.json"), JSON.stringify(data, null, 2) + "\n");
fs.writeFileSync(path.join(HQ, "STATUS.md"), renderMarkdown(data));
fs.writeFileSync(path.join(HQ, "summary.html"), renderHtml(data));

const t = data.todo;
console.log(`[scan] ${data.scannedAt} · 할일 ${t.total}건 완료율 ${t.rate}% (이월 ${t.carry}) · 저장소 ${data.repos.ok}/${data.repos.total} 정상 · 메모리 ${mirrors.map((m) => `${m.label} ${m.files}`).join(", ")}`);

// ── STATUS.md (GitHub 앱에서 오프라인 열람용) ───────────
function bar(done, total, width = 12) {
  const n = total ? Math.round((done / total) * width) : 0;
  return "█".repeat(n) + "░".repeat(width - n);
}

function renderMarkdown(d) {
  const t = d.todo;
  const fmt = (x) => `${x.due ? x.due.slice(5).replace("-", "/") + " " : ""}${x.text}${x.owner ? ` @${x.owner}` : ""} _(${DIVISIONS[x.div]})_`;
  const L = [];
  L.push(`# 경영본부 현황`, "", `> 스캔 ${d.scannedAt} · \`npm run scan\`이 자동 생성 — 직접 고치지 말 것. 할일은 [TODO.md](TODO.md)에서 고친다.`, "");
  L.push(`## 할일 진척 — 완료율 ${t.rate}%`, "");
  L.push(`\`${bar(t.done, t.total, 20)}\` **${t.done}/${t.total}** 완료 · 진행 ${t.doing} · 대기 ${t.todo} · 이월 ${t.carry}`, "");
  if (t.total) {
    L.push("```mermaid", "pie showData", "  title 할일 상태");
    [["완료", t.done], ["진행", t.doing], ["대기", t.todo], ["이월", t.carry]].forEach(([k, v]) => v && L.push(`  "${k}" : ${v}`));
    L.push("```", "");
  }
  L.push("### 본부별", "", "| 본부 | 진행 | 완료 | 이월 |", "|---|---|---|---|");
  t.byDivision.forEach((x) => L.push(`| ${x.name} | \`${bar(x.done, x.total)}\` ${x.rate}% | ${x.done}/${x.total} | ${x.carry || ""} |`));
  L.push("", `### ↻ 이월 — 다음으로 넘길 일 (${t.carry})`, "");
  L.push(...(t.carryList.length ? t.carryList.map((x) => `- ${fmt(x)}${x.overdue ? ` — **${x.overdue}일 지남**` : ""}`) : ["- 없음"]));
  L.push("", `### 다가오는 7일 (${t.upcoming.length})`, "");
  L.push(...(t.upcoming.length ? t.upcoming.map((x) => `- ${x.status === "doing" ? "◐ " : ""}${fmt(x)}`) : ["- 없음"]));
  L.push("", `## 저장소 — ${d.repos.ok}/${d.repos.total} 정상${d.repos.fetched ? "" : " (fetch 없이 마지막으로 받아온 원격 기준)"}`, "");
  L.push("| 저장소 | 브랜치 | 상태 | 7일 커밋 | 마지막 커밋 |", "|---|---|---|---|---|");
  [...d.repos.list]
    .sort((a, b) => a.ok - b.ok || (b.lastCommitAt || "").localeCompare(a.lastCommitAt || ""))
    .forEach((r) => L.push(`| ${r.name} | ${r.branch} | ${r.ok ? "✅ 정상" : "⚠️ " + r.issues.join(", ")} | ${r.commits7d} | ${(r.lastCommitAt || "").slice(0, 10)} ${(r.lastCommitMsg || "").replace(/\|/g, "\\|").slice(0, 60)} |`));
  L.push("", "## 에이전트 메모리 사본", "", "| 출처 | 파일 | 마지막 수정 |", "|---|---|---|");
  d.mirrors.forEach((m) => L.push(`| [${m.label}](mirror/${m.name}/) | ${m.files} | ${m.latest || "-"} |`));
  L.push("", "ChatGPT 앱의 저장된 메모리는 OpenAI 서버에만 있어 여기 들어오지 않는다.", "");
  if (d.pendingReports) L.push(`안티그래비티 미처리 보고 ${d.pendingReports}건 — \`antigravity-hq-updates.json\``, "");
  return L.join("\n");
}

// ── summary.html (workers.dev 첫 화면) ─────────────────
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function renderHtml(d) {
  const t = d.todo;
  const S = [
    ["done", "완료", "✓"],
    ["doing", "진행", "◐"],
    ["todo", "대기", "○"],
    ["carry", "이월", "↻"],
  ];
  const pct = (n, tot) => (tot ? Math.round((n / tot) * 100) : 0);
  const seg = (x, tot) =>
    S.filter(([k]) => x[k])
      .map(([k, label]) => `<span class="seg s-${k}" style="flex:${x[k]}" data-tip="${label} ${x[k]}건 · ${pct(x[k], tot)}%"></span>`)
      .join("");
  const R = 54;
  const C = 2 * Math.PI * R;
  const ring = t.total ? (t.done / t.total) * C : 0;
  const dd = (iso) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : "");
  const item = (x, extra = "") => `<li><span class="ico i-${x.status}" aria-hidden="true">${S.find(([k]) => k === x.status)[2]}</span><span class="due">${dd(x.due)}</span><span class="txt">${esc(x.text)}${x.owner ? ` <em>@${esc(x.owner)}</em>` : ""}</span><span class="tag">${esc(DIVISIONS[x.div])}</span>${extra}</li>`;
  const badRepos = d.repos.list.filter((r) => !r.ok).sort((a, b) => b.issues.length - a.issues.length);

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">
<title>경영본부 요약판</title>
<style>
  :root {
    --bg: #14171c; --panel: #1b1f26; --line: #2a2f38; --text: #e9eaec; --dim: #8b93a1; --amber: #e8a33d;
    --done: #0ca30c; --doing: #3987e5; --todo: #6b7280; --carry: #d03b3b;
    --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    --sans: -apple-system, BlinkMacSystemFont, "Pretendard", "Segoe UI", Roboto, sans-serif;
    color-scheme: dark;
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text); font: 14px/1.5 var(--sans); padding-inline: 16px; }
  .wrap { max-width: 760px; margin: 0 auto; padding-block: 20px 64px; }
  header { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
  .mark { font: 700 12px var(--mono); color: var(--amber); border: 1px solid var(--amber); border-radius: 4px; padding: 3px 6px; }
  h1 { font-size: 18px; margin: 0; }
  .sub { color: var(--dim); font-size: 12px; margin: 2px 0 0; }
  header nav { margin-left: auto; display: flex; gap: 8px; }
  header nav a { color: var(--dim); font-size: 12px; text-decoration: none; border: 1px solid var(--line); border-radius: 8px; padding: 6px 10px; }
  header nav a.primary { color: var(--amber); border-color: var(--amber); }
  section { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 16px; margin-bottom: 12px; }
  h2 { font-size: 14px; margin: 0 0 12px; display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  h2 small { color: var(--dim); font-weight: 400; font-size: 12px; }
  .hero { display: flex; gap: 20px; align-items: center; flex-wrap: wrap; }
  .ring { position: relative; width: 132px; height: 132px; flex-shrink: 0; }
  .ring svg { transform: rotate(-90deg); }
  .ring .val { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .ring .val b { font: 700 30px var(--sans); font-variant-numeric: tabular-nums; }
  .ring .val span { color: var(--dim); font-size: 11.5px; }
  .tiles { flex: 1; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; min-width: 240px; }
  .tile { border: 1px solid var(--line); border-radius: 10px; padding: 10px 8px; text-align: center; }
  .tile b { display: block; font-size: 22px; font-variant-numeric: tabular-nums; }
  .tile span { color: var(--dim); font-size: 11.5px; }
  .tile .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; vertical-align: 1px; }
  .stack { display: flex; gap: 2px; height: 14px; border-radius: 4px; overflow: hidden; background: var(--line); }
  .stack.big { height: 18px; margin-top: 16px; }
  .seg { min-width: 4px; cursor: default; }
  .seg:first-child { border-radius: 4px 0 0 4px; } .seg:last-child { border-radius: 0 4px 4px 0; } .seg:only-child { border-radius: 4px; }
  .s-done { background: var(--done); } .s-doing { background: var(--doing); } .s-todo { background: var(--todo); } .s-carry { background: var(--carry); }
  .legend { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 8px; color: var(--dim); font-size: 12px; }
  .legend i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; }
  .div-row { display: grid; grid-template-columns: 92px 1fr 88px; gap: 10px; align-items: center; padding: 7px 0; border-top: 1px solid var(--line); }
  .div-row:first-of-type { border-top: 0; }
  .div-row .n { font-size: 13px; font-weight: 600; }
  .div-row .c { text-align: right; font: 12px var(--mono); color: var(--dim); font-variant-numeric: tabular-nums; }
  .div-row .c b { color: var(--text); font-weight: 600; }
  ul.list { list-style: none; margin: 0; padding: 0; }
  ul.list li { display: flex; gap: 8px; align-items: baseline; padding: 8px 0; border-top: 1px solid var(--line); font-size: 13.5px; }
  ul.list li:first-child { border-top: 0; }
  .ico { width: 16px; text-align: center; flex-shrink: 0; font-weight: 700; }
  .i-done { color: var(--done); } .i-doing { color: var(--doing); } .i-todo { color: var(--dim); } .i-carry { color: var(--carry); }
  .due { font: 12px var(--mono); color: var(--dim); width: 38px; flex-shrink: 0; font-variant-numeric: tabular-nums; }
  .txt { flex: 1; min-width: 0; } .txt em { color: var(--dim); font-style: normal; font-size: 12px; }
  .tag { font: 10.5px var(--mono); color: var(--dim); border: 1px solid var(--line); border-radius: 4px; padding: 1px 6px; flex-shrink: 0; white-space: nowrap; }
  .late { font: 11px var(--mono); color: var(--text); border: 1px solid var(--carry); border-radius: 4px; padding: 1px 6px; flex-shrink: 0; white-space: nowrap; }
  .empty { color: var(--dim); font-size: 13px; }
  .repo-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }
  .repo-list li .txt { font-family: var(--mono); font-size: 12.5px; }
  .foot { color: var(--dim); font-size: 12px; line-height: 1.7; }
  .foot code { font-family: var(--mono); color: var(--text); background: var(--bg); border: 1px solid var(--line); border-radius: 4px; padding: 0 5px; }
  #tip { position: fixed; pointer-events: none; background: #0e1014; border: 1px solid var(--line); color: var(--text); font-size: 12px; padding: 5px 9px; border-radius: 6px; opacity: 0; transition: opacity .1s; z-index: 10; }
  @media (max-width: 520px) {
    .tiles, .repo-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ring { margin: 0 auto; }
    .div-row { grid-template-columns: 76px 1fr 72px; }
    ul.list li { flex-wrap: wrap; row-gap: 4px; }
    ul.list li .txt { flex-basis: calc(100% - 70px); }
    ul.list li .txt + .tag { margin-left: 62px; }
    ul.repo-list li { flex-wrap: nowrap; }
    ul.repo-list li .txt { flex-basis: auto; }
    ul.repo-list li .txt + .tag { margin-left: 0; }
  }
  .txt em { white-space: nowrap; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <span class="mark">HQ</span>
    <div><h1>경영본부 요약판</h1><p class="sub">스캔 ${esc(d.scannedAt)} · 오늘 ${esc(d.today)}</p></div>
    <nav><a class="primary" href="/dashboard">전체 대시보드 →</a><a href="/links">사이트 바로가기</a></nav>
  </header>

  <section aria-label="할일 진척">
    <h2>할일 진척 <small>TODO.md · ${t.total}건</small></h2>
    <div class="hero">
      <div class="ring" role="img" aria-label="완료율 ${t.rate}%">
        <svg width="132" height="132" viewBox="0 0 132 132">
          <circle cx="66" cy="66" r="${R}" fill="none" stroke="var(--line)" stroke-width="12"/>
          ${ring ? `<circle cx="66" cy="66" r="${R}" fill="none" stroke="var(--done)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${ring.toFixed(1)} ${C.toFixed(1)}"/>` : ""}
        </svg>
        <div class="val"><b>${t.rate}%</b><span>완료 ${t.done}/${t.total}</span></div>
      </div>
      <div class="tiles">
        ${S.map(([k, label]) => `<div class="tile"><b>${t[k]}</b><span><i class="dot s-${k}"></i>${label}</span></div>`).join("")}
      </div>
    </div>
    ${t.total ? `<div class="stack big" role="img" aria-label="${S.map(([k, l]) => `${l} ${t[k]}건`).join(", ")}">${seg(t, t.total)}</div>` : ""}
    <div class="legend">${S.map(([k, label]) => `<span><i class="s-${k}"></i>${label} ${pct(t[k], t.total)}%</span>`).join("")}</div>
  </section>

  <section aria-label="본부별 진행">
    <h2>본부별 진행 <small>완료 / 전체</small></h2>
    ${t.byDivision.length ? t.byDivision.map((x) => `<div class="div-row"><span class="n">${esc(x.name)}</span><div class="stack" role="img" aria-label="${esc(x.name)} 완료 ${x.done}/${x.total}">${seg(x, x.total)}</div><span class="c"><b>${x.rate}%</b> ${x.done}/${x.total}</span></div>`).join("") : `<p class="empty">TODO.md에 할일이 없습니다.</p>`}
  </section>

  <section aria-label="이월">
    <h2><span><span class="i-carry">↻</span> 이월 — 다음으로 넘길 일</span><small>${t.carryList.length}건</small></h2>
    ${t.carryList.length ? `<ul class="list">${t.carryList.map((x) => item(x, x.overdue ? `<span class="late">${x.overdue}일 지남</span>` : `<span class="late">넘김</span>`)).join("")}</ul>` : `<p class="empty">밀린 일이 없습니다.</p>`}
  </section>

  <section aria-label="다가오는 7일">
    <h2>다가오는 7일 <small>${t.upcoming.length}건</small></h2>
    ${t.upcoming.length ? `<ul class="list">${t.upcoming.map((x) => item(x)).join("")}</ul>` : `<p class="empty">7일 안에 기한인 일이 없습니다.</p>`}
    ${t.doingList.length ? `<h2 style="margin-top:14px">그 밖에 진행 중 <small>${t.doingList.length}건</small></h2><ul class="list">${t.doingList.map((x) => item(x)).join("")}</ul>` : ""}
  </section>

  <section aria-label="저장소 상태">
    <h2>저장소 상태 <small>~/dev ${d.repos.total}개${d.repos.fetched ? "" : " · fetch 없이 계산"}</small></h2>
    <div class="repo-tiles">
      <div class="tile"><b>${d.repos.ok}</b><span><span class="i-done">✓</span> 정상</span></div>
      <div class="tile"><b>${d.repos.dirty}</b><span>미커밋</span></div>
      <div class="tile"><b>${d.repos.unpushed}</b><span>미푸시</span></div>
      <div class="tile"><b>${d.repos.noRemote}</b><span>원격 없음</span></div>
    </div>
    ${badRepos.length ? `<ul class="list repo-list">${badRepos.map((r) => `<li><span class="ico i-carry" aria-hidden="true">!</span><span class="txt">${esc(r.name)}</span><span class="tag">${esc(r.issues.join(" · "))}</span></li>`).join("")}</ul>` : `<p class="empty">모든 저장소가 커밋·푸시돼 있습니다.</p>`}
  </section>

  <section aria-label="메모리 사본" class="foot">
    <h2 style="color:var(--text)">에이전트 메모리 사본 <small>mirror/</small></h2>
    ${d.mirrors.map((m) => `${esc(m.label)} ${m.files}개 (${esc(m.latest || "-")})`).join(" · ")}<br>
    ChatGPT 앱의 저장된 메모리는 OpenAI 서버에만 있어 포함되지 않습니다.${d.pendingReports ? `<br>안티그래비티 미처리 보고 ${d.pendingReports}건` : ""}
  </section>

  <p class="foot">할일 추가·완료는 <code>~/dev/hq/TODO.md</code>에서 합니다 — <code>[ ]</code> 대기 · <code>[~]</code> 진행 · <code>[x]</code> 완료 · <code>[&gt;]</code> 넘김. 폰에서는 GitHub 앱으로 고치면 다음 스캔에 반영됩니다.</p>
</div>
<div id="tip" role="tooltip"></div>
<script>
  const tip = document.getElementById("tip");
  document.querySelectorAll("[data-tip]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      tip.textContent = el.dataset.tip;
      tip.style.left = Math.min(e.clientX + 12, innerWidth - tip.offsetWidth - 8) + "px";
      tip.style.top = e.clientY - 34 + "px";
      tip.style.opacity = 1;
    });
    el.addEventListener("pointerleave", () => (tip.style.opacity = 0));
  });
</script>
</body>
</html>
`;
}
