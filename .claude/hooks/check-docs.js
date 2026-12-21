// Stop 훅: 이번에 바뀐 내용에 맞는 md를 같이 고쳤는지 점검한다(CLAUDE.md '바뀌면 같이 고칠 문서' 표).
// - 작업을 마칠 때마다 커밋 전 파일들의 내용 지문을 기억해 두고(.doc-state.json),
//   "지난번 마칠 때 이후 바뀐 것"만 본다. 그래서 문서를 한 번 고친 뒤 사이트를 또 바꿔도 다시 잡는다.
// - 규칙마다: 대상 파일이 이번에 바뀌었는데 그 문서는 이번에 안 바뀌었으면 알린다.
// - 대화 기록에서 사용자가 바로잡은 말이 보이면 위임 로그를 떠올리게 한다.
// - 한 번 알린 내용은 다시 알리지 않는다(알릴 때도 지문을 저장). 커밋된 변경은 보지 않는다.
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const RULES = [
  { doc: "작업기록.md", why: "사이트를 바꿨으면 날짜 아래에 무엇을, 왜 바꿨는지 한두 줄", match: (f) => f.startsWith("site/") },
  { doc: "DESIGN.md", why: "색·글꼴·배치·움직임 규칙이 바뀌었다면 규칙과 예외", match: (f) => f === "site/src/app/globals.css" || f.startsWith("site/src/components/") },
  { doc: "brand.md", why: "소개 문장·말투·강점이 바뀌었다면 바뀐 문장과 이유", match: (f) => f === "site/src/lib/resume.ts" || f === "site/src/components/hero-intro.tsx" || f.startsWith("site/src/app/about/") },
  { doc: "docs/역량매트릭스.md", why: "이력서·경력 근거가 바뀌었다면 근거와 출처", match: (f) => f === "site/src/lib/resume.ts" },
  { doc: "README.md", why: "새 도구·스킬·만드는 방법이 생겼다면 'AI 사용 지도'·'만든 방법'", match: (f) => f === "site/package.json" || f === "CLAUDE.md" || (f.startsWith(".claude/") && !f.includes(".doc-state") && !f.endsWith("settings.local.json")) },
];
const DELEGATION = "docs/위임로그/전현우.md";
/* 사용자가 결과를 바로잡을 때 자주 쓰는 말 */
const CORRECTION = /(왜\s|왜\?|왜$|다른데|이상해|어색|잘못|틀렸|아니\s|아니라|놓쳤|빠졌|잘려|엇나|안\s?보|안\s?맞|다시 확인|모르겠어)/;

let input = "";
process.stdin.on("data", (c) => (input += c));
process.stdin.on("end", () => {
  let data = {};
  try { data = JSON.parse(input || "{}"); } catch {}
  if (data.stop_hook_active) process.exit(0);

  const root = process.env.CLAUDE_PROJECT_DIR || path.resolve(__dirname, "..", "..");
  const stateFile = path.join(root, ".claude", "hooks", ".doc-state.json");
  let state = { files: {}, transcriptLines: 0 };
  try { state = { ...state, ...JSON.parse(fs.readFileSync(stateFile, "utf8")) }; } catch {}

  let out = "";
  try {
    out = execFileSync("git", ["-C", root, "status", "--porcelain", "-z", "--untracked-files=all"], { encoding: "utf8" });
  } catch { process.exit(0); }
  const changed = out.split("\0").filter(Boolean).map((l) => l.slice(3)).filter((f) => !f.includes(".doc-state") && !f.endsWith(".last-alert"));
  const hash = (f) => {
    try { return crypto.createHash("sha1").update(fs.readFileSync(path.join(root, f))).digest("hex"); } catch { return "deleted"; }
  };
  const now = Object.fromEntries(changed.map((f) => [f, hash(f)]));
  const fresh = (f) => f in now && now[f] !== state.files[f]; /* 지난번 마칠 때 이후 새로 바뀜 */

  const needs = [];
  for (const r of RULES) {
    const hits = changed.filter((f) => r.match(f) && fresh(f));
    if (hits.length && !fresh(r.doc)) needs.push(`- ${r.doc}: ${r.why} (바뀐 파일: ${hits.slice(0, 4).join(", ")}${hits.length > 4 ? ` 외 ${hits.length - 4}개` : ""})`);
  }

  /* 대화 기록: 지난번 마칠 때 이후의 사용자 말에서 바로잡은 표현 찾기 */
  let lines = [];
  try { lines = fs.readFileSync(data.transcript_path, "utf8").split("\n"); } catch {}
  const quotes = [];
  for (const line of lines.slice(Math.min(state.transcriptLines, lines.length))) {
    let e;
    try { e = JSON.parse(line); } catch { continue; }
    if (e.type !== "user" || e.isMeta || e.toolUseResult || e.message?.role !== "user") continue;
    /* 대화를 줄일 때 생긴 요약문은 사용자 말이 아니다(예전 대화의 단어가 섞여 있어 잘못 잡힘) */
    if (e.isCompactSummary || e.isVisibleInTranscriptOnly) continue;
    const c = e.message.content;
    const texts = typeof c === "string" ? [c] : Array.isArray(c) ? c.filter((x) => x.type === "text").map((x) => x.text) : [];
    for (const t of texts) {
      if (!t || t.trimStart().startsWith("<") || t.startsWith("This session is being continued")) continue;
      const m = t.match(CORRECTION);
      if (m) quotes.push(t.replace(/\s+/g, " ").slice(0, 40));
    }
  }
  if (quotes.length && !fresh(DELEGATION)) {
    needs.push(`- ${DELEGATION}: 이번에 사용자가 바로잡은 말이 있습니다(예: "${quotes[quotes.length - 1]}"). AI 결과를 사람이 잡아 고친 일이면 6칸 양식으로 추가`);
  }

  /* 다음 비교를 위해 지금 상태를 저장(알릴 때도 저장해서 같은 내용을 반복해 알리지 않음) */
  try { fs.writeFileSync(stateFile, JSON.stringify({ files: now, transcriptLines: lines.length }, null, 0)); } catch {}

  if (!needs.length) process.exit(0);
  process.stderr.write(
    "이번 변경에 맞춰 아래 문서를 확인하세요(CLAUDE.md '바뀌면 같이 고칠 문서' 표).\n" +
    needs.join("\n") +
    "\n해당 없는 항목은 이유를 말하고 마치면 됩니다. 링크·제출물이 바뀌었다면 제출서.md, 남은 일이 끝나거나 생겼다면 작업기록.md '남은 일'도 함께."
  );
  process.exit(2);
});
