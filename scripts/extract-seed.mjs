// hq-dashboard.html 안의 defaultData()를 그대로 꺼내 hq-seed.json으로 만든다.
// 대표페이지(summary.html)가 사업부·사이트·제휴 데이터를 쓰려면 스캔이 읽을 수 있는
// 형태가 필요한데, 정본은 대시보드 쪽에 있으므로 복사본을 두지 않고 매 스캔마다 뽑아 쓴다.
import fs from "node:fs";
import path from "node:path";
import url from "node:url";

const HQ = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), "..");
const SRC = path.join(HQ, "hq-dashboard.html");

const START = "  function defaultData(){";

export function extractSeed() {
  const html = fs.readFileSync(SRC, "utf8");
  const from = html.indexOf(START);
  if (from < 0) throw new Error("hq-dashboard.html에서 defaultData()를 찾지 못했습니다.");

  // 중괄호 수를 세어 함수 본문의 끝을 찾는다. 문자열 안의 괄호는 건너뛴다.
  let depth = 0;
  let i = html.indexOf("{", from);
  const bodyStart = i;
  let quote = null;
  for (; i < html.length; i++) {
    const c = html[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === "'" || c === '"' || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) break;
  }
  if (depth !== 0) throw new Error("defaultData() 본문의 끝을 찾지 못했습니다.");

  const body = html.slice(bodyStart, i + 1);
  // uid()는 대시보드에서 난수를 쓰지만, 스캔 결과가 매번 달라지면 안 되므로 순번으로 고정한다.
  let n = 0;
  const make = new Function("uid", `return (function defaultData()${body})();`);
  return make(() => "s" + ++n);
}

export function writeSeed() {
  const seed = extractSeed();
  const out = path.join(HQ, "hq-seed.json");
  fs.writeFileSync(out, JSON.stringify(seed, null, 1) + "\n");
  return seed;
}

if (import.meta.url === url.pathToFileURL(process.argv[1]).href) {
  const seed = writeSeed();
  console.log(
    `[seed] 사업부 ${seed.divisions.length} · 사이트 ${seed.sites.length} · 제휴 ${seed.affiliates.length} · 개발 ${seed.devProjects.length} · 기록 ${seed.logs.length}`
  );
}
