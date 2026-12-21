// Stop 훅: site/가 바뀌었는데 작업기록.md가 안 바뀌었으면 한 번 알려 준다.
// - 커밋된 변경은 보지 않는다(git status 기준).
// - 문서만 바뀌었으면 조용히 통과.
// - 같은 변경 묶음으로는 한 번만 알린다(.claude/hooks/.last-alert).
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

let input = "";
process.stdin.on("data", (c) => (input += c));
process.stdin.on("end", () => {
  let data = {};
  try { data = JSON.parse(input || "{}"); } catch {}
  if (data.stop_hook_active) process.exit(0);

  const root = process.env.CLAUDE_PROJECT_DIR || path.resolve(__dirname, "..", "..");
  let out;
  try {
    out = execFileSync("git", ["-C", root, "status", "--porcelain", "-z", "--untracked-files=all"], { encoding: "utf8" });
  } catch { process.exit(0); }

  const files = out.split("\0").filter(Boolean).map((l) => l.slice(3));
  const site = files.filter((f) => f.startsWith("site/"));
  if (site.length === 0) process.exit(0);
  if (files.includes("작업기록.md")) process.exit(0);

  const stamp = crypto.createHash("sha1").update(site.sort().join("\n")).digest("hex");
  const mark = path.join(root, ".claude", "hooks", ".last-alert");
  try { if (fs.readFileSync(mark, "utf8").trim() === stamp) process.exit(0); } catch {}
  try { fs.writeFileSync(mark, stamp); } catch {}

  const list = site.slice(0, 8).join(", ") + (site.length > 8 ? ` 외 ${site.length - 8}개` : "");
  process.stderr.write(
    `site/가 바뀌었는데 작업기록.md가 그대로입니다 (${list}). ` +
    `CLAUDE.md 표에 따라 작업기록.md(필요하면 DESIGN.md 등)에 무엇을 왜 바꿨는지 적은 뒤 마치세요. ` +
    `기록할 내용이 아니면 이유를 말하고 그대로 마쳐도 됩니다.`
  );
  process.exit(2);
});
