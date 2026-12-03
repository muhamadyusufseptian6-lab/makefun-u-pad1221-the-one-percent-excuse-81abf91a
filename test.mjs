// TDD-lite tests for the One Percent Excuse entry.
// Run: node test.mjs  (exit 0 = all green)
// Checks, one per kit requirement:
//  1. main.ts exits 0 and writes /output/entry.txt semantics (via a temp path arg)
//  2. entry.txt is UTF-8, 1-200 chars, exactly one line, not only whitespace
//  3. two runs are byte-identical (deterministic)
//  4. main.ts imports stdlib only (node: builtins)
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

const main = new URL("./main.ts", import.meta.url).pathname;

// 4. stdlib-only: every import must be a node: builtin
const src = readFileSync(main, "utf8");
const imports = [...src.matchAll(/(?:from\s+["']([^"']+)["']|require\(\s*["']([^"']+)["']\s*\))/g)].map(
  (m) => m[1] ?? m[2],
);
check(
  "stdlib-only imports",
  imports.length > 0 && imports.every((i) => i.startsWith("node:")),
  `imports: ${imports.join(", ") || "(none)"}`,
);

// 1+2+3. run twice into temp dirs, compare
const outs = [];
for (let i = 0; i < 2; i++) {
  const dir = mkdtempSync(join(tmpdir(), "one-percent-"));
  const out = join(dir, "entry.txt");
  try {
    execFileSync("node", [main, out], { stdio: "pipe", timeout: 15000 });
  } catch (e) {
    check(`run ${i + 1} exit 0`, false, String(e.message ?? e));
    continue;
  }
  check(`run ${i + 1} exit 0`, true);
  outs.push(readFileSync(out));
}

if (outs.length === 2) {
  check("deterministic: two runs byte-identical", outs[0].equals(outs[1]));
  const text = outs[0].toString("utf8");
  const chars = [...text].length;
  check("entry.txt 1-200 chars", chars >= 1 && chars <= 200, `${chars} chars`);
  check("entry.txt exactly one line", !text.includes("\n") && !text.includes("\r"), JSON.stringify(text));
  check("entry.txt not only whitespace", text.trim().length > 0);
  check("entry.txt mentions laptop/battery/dying", /1%/.test(text) && /fan|screen|battery/i.test(text), JSON.stringify(text));
  console.log(`LINE (${chars} chars): ${text}`);
}

if (failures > 0) {
  console.error(`${failures} test(s) failed`);
  process.exit(1);
}
console.log("All tests green.");
