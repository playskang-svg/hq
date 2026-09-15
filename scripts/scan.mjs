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
import { extractSeed } from "./extract-seed.mjs";
import { renderHtml } from "./render-summary.mjs";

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

function buildAgentStatus(repos, mirrors, reports) {
  const mirror = (name) => mirrors.find((m) => m.name === name) || { files: 0, latest: null };
  const githubRepos = repos.filter((r) => r.source === "github").length;
  const claude = mirror("claude-memory");
  const codex = mirror("codex-memory");
  const antigravity = mirror("antigravity-rules");
  return {
    updatedAt: `${stamp} KST`,
    active: GITHUB_MODE ? 1 : 0,
    callable: 1,
    connected: 3,
    list: [
      {
        id: "github-actions",
        name: "HQ 자동갱신",
        platform: "GitHub Actions",
        status: GITHUB_MODE ? "active" : "ready",
        statusLabel: GITHUB_MODE ? "가동" : "실행 대기",
        summary: "경영 데이터를 주기적으로 스캔하고 GitHub와 라이브 보드를 같은 상태로 맞춥니다.",
        matches: ["저장소 스캔", "현황 생성", "자동 커밋", "Worker 배포"],
        rules: [
          "6시간마다, main의 관리 소스 변경 시, 또는 수동 호출 시 실행",
          "생성물만 자동 커밋하고 다른 저장소의 소스는 변경하지 않음",
          "API에서 보이지 않는 비공개 저장소는 삭제하지 않고 이전 스냅샷으로 보존",
          "Cloudflare 배포 시크릿이 있을 때만 라이브 Worker를 배포",
        ],
        achievements: [
          `GitHub API로 ${githubRepos}/${repos.length}개 저장소 직접 확인`,
          `할일 ${active.length}건과 이월 ${carry.length}건을 요약판에 반영`,
          `마지막 자동 현황 생성 ${stamp} KST`,
        ],
      },
      {
        id: "github-copilot",
        name: "애드블스 경영비서",
        platform: "GitHub Copilot",
        status: "ready",
        statusLabel: "호출 대기",
        summary: "GitHub 웹에서 질문을 받고 HQ 할일과 경영보드 변경을 검토 가능한 PR로 전달합니다.",
        matches: ["경영 질의", "TODO 관리", "현황 해석", "PR 작성"],
        rules: [
          "사용자가 GitHub 웹에서 명시적으로 선택했을 때만 실행",
          "TODO.md를 할일 정본으로 사용하고 생성 파일은 직접 편집하지 않음",
          "KST 기준 시각과 마지막 스캔 시각을 함께 밝혀 답변",
          "비밀값을 노출하지 않고 변경은 검토 가능한 pull request로 전달",
        ],
        achievements: [
          "GitHub 웹용 hq-manager.agent.md 프로필 배치 완료",
          "HQ 규칙·할일·현황을 우선 읽는 작업 순서 내장",
          "자동갱신 에이전트와 PR → 스캔 → 배포 흐름으로 연결",
        ],
      },
      {
        id: "claude",
        name: "Claude · Cowork",
        platform: "경영·전략",
        status: claude.files ? "connected" : "idle",
        statusLabel: claude.files ? "기록 연결" : "기록 없음",
        summary: "사업 전략, 전체 대시보드 본문과 경영 의사결정 기록을 담당합니다.",
        matches: ["사업 전략", "경영보드", "의사결정", "조직 운영"],
        rules: [
          "경영 판단과 전체 대시보드 변경은 근거 자료를 먼저 확인",
          "hq-dashboard.html 변경 시 GitHub와 Worker 배포를 함께 갱신",
          "사용자 수정 보호를 위해 작업 전 원격 변경을 먼저 반영",
        ],
        achievements: [
          `메모리 규칙 ${claude.files}개 연결`,
          `마지막 기록 ${claude.latest || "확인되지 않음"}`,
          "경영 대시보드와 5대 사업부 운영 구조 유지",
        ],
      },
      {
        id: "codex",
        name: "Codex",
        platform: "개발·배포",
        status: codex.files ? "connected" : "idle",
        statusLabel: codex.files ? "기록 연결" : "기록 없음",
        summary: "코드 변경, 검증, 자동화 설계와 실제 서비스 배포를 담당합니다.",
        matches: ["코드 구현", "오류 진단", "검증", "프로덕션 배포"],
        rules: [
          "저장소 규칙과 기존 변경을 보존하고 요청 범위만 수정",
          "생성 파일은 원본 스크립트에서 만들고 배포 후 라이브 응답 확인",
          "파괴적 변경과 권한 확대는 명시적 근거 없이 수행하지 않음",
        ],
        achievements: [
          `Codex 메모리 ${codex.files}개 연결`,
          `마지막 기록 ${codex.latest || "확인되지 않음"}`,
          "GitHub 상시 에이전트와 Cloudflare 자동 배포 연결",
        ],
      },
      {
        id: "antigravity",
        name: "Antigravity",
        platform: "로컬 실행·보고",
        status: reports ? "busy" : "connected",
        statusLabel: reports ? `보고 ${reports}건 대기` : "동기화",
        summary: "각 프로젝트의 로컬 작업 결과와 사업 보고사항을 HQ 대기열로 전달합니다.",
        matches: ["로컬 작업", "프로젝트 보고", "상태 변경", "보고 큐"],
        rules: [
          "코드 밖의 중요 결과는 antigravity-hq-updates.json 끝에 추가",
          "기존 보고 항목을 덮어쓰거나 임의로 삭제하지 않음",
          "커밋·배포·문제 발견·상태 변경을 경영본부에 보고",
        ],
        achievements: [
          `연동 규칙 ${antigravity.files}개 유지`,
          `마지막 규칙 갱신 ${antigravity.latest || "확인되지 않음"}`,
          reports ? `현재 미처리 보고 ${reports}건` : "현재 미처리 보고 없음",
        ],
      },
    ],
  };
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
const reports = pendingReports();
const agents = buildAgentStatus(repos, mirrors, reports);

// ── 사업 데이터 집계 ───────────────────────────────────
// 사업부·사이트·제휴·개발 목록의 정본은 hq-dashboard.html의 defaultData()다.
// 대표페이지가 차트로 그릴 수 있도록 여기서 세어 둔다.
const PROJ_STATES = ["진행", "대기", "완료", "보류"];

function business() {
  let seed;
  try {
    seed = extractSeed();
  } catch (err) {
    console.warn(`[scan] 사업 데이터를 읽지 못해 대표페이지에서 생략합니다 — ${err.message}`);
    return null;
  }

  const norm = (v) => (PROJ_STATES.includes(v) ? v : "기타");

  const divisions = seed.divisions.map((dv) => {
    const byState = {};
    dv.projects.forEach((p) => {
      const k = norm(p.status);
      byState[k] = (byState[k] || 0) + 1;
    });
    return {
      id: dv.id,
      code: dv.code,
      name: dv.name,
      head: dv.head,
      revenue: dv.revenue || 0,
      teams: dv.teams.map((tm) => ({ name: tm.name, head: tm.head, scope: tm.scope })),
      projects: dv.projects.map((p) => ({ name: p.name, status: norm(p.status), note: p.note || "" })),
      byState,
      total: dv.projects.length,
    };
  });

  const countBy = (list, pick) =>
    list.reduce((acc, x) => {
      const k = pick(x) || "미확인";
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});

  const sites = seed.sites.map((st) => ({
    domain: st.domain,
    platform: st.platform,
    division: st.division || "",
    approval: st.approval || "미확인",
    adsTxt: st.adsTxt || "미확인",
    lastUpdated: st.lastUpdated || "",
    note: st.note || "",
  }));

  const logs = [...seed.logs]
    .filter((l) => l.date)
    .sort((a, b) => b.date.localeCompare(a.date));

  return {
    divisions,
    projectTotal: divisions.reduce((n, dv) => n + dv.total, 0),
    projectByState: divisions.reduce((acc, dv) => {
      Object.entries(dv.byState).forEach(([k, v]) => (acc[k] = (acc[k] || 0) + v));
      return acc;
    }, {}),
    teamTotal: divisions.reduce((n, dv) => n + dv.teams.length, 0),
    sites,
    sitesByApproval: countBy(sites, (x) => x.approval),
    sitesByDivision: countBy(sites, (x) => DIVISIONS[x.division] || "미분류"),
    affiliates: seed.affiliates.map((a) => ({
      name: a.name,
      priority: a.priority || "",
      watchClosely: !!a.watchClosely,
      checkMethod: a.checkMethod || "",
      lastChecked: a.lastChecked || "",
      memo: a.memo || a.revenueNote || "",
    })),
    devProjects: seed.devProjects.map((p) => ({
      folder: p.folder,
      division: p.division || "",
      note: p.note || "",
    })),
    logs: logs.slice(0, 30),
    logTotal: logs.length,
  };
}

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
  agents,
  mirrors,
  pendingReports: reports,
  business: business(),
};

fs.writeFileSync(path.join(HQ, "status.json"), JSON.stringify(data, null, 2) + "\n");
fs.writeFileSync(path.join(HQ, "STATUS.md"), renderMarkdown(data));
fs.writeFileSync(path.join(HQ, "summary.html"), renderHtml(data, DIVISIONS));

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
  L.push("", "## 에이전트 매칭 및 동작 현황", "", "| 에이전트 | 플랫폼 | 상태 | 매칭 업무 |", "|---|---|---|---|");
  d.agents.list.forEach((a) => L.push(`| ${a.name} | ${a.platform} | ${a.statusLabel} | ${a.matches.join(" · ")} |`));
  L.push("", "## 에이전트 메모리 사본", "", "| 출처 | 파일 | 마지막 수정 |", "|---|---|---|");
  d.mirrors.forEach((m) => L.push(`| [${m.label}](mirror/${m.name}/) | ${m.files} | ${m.latest || "-"} |`));
  L.push("", "ChatGPT 앱의 저장된 메모리는 OpenAI 서버에만 있어 여기 들어오지 않는다.", "");
  if (d.pendingReports) L.push(`안티그래비티 미처리 보고 ${d.pendingReports}건 — \`antigravity-hq-updates.json\``, "");
  return L.join("\n");
}
