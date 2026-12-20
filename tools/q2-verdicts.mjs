// Check the single short text column independently of CLI table decoration.
import { readFileSync } from "node:fs";

const expected = new Set([
  "rls", "policies", "publication", "trigger", "rpc", "backend", "anon", "authenticated",
]);
const output = readFileSync(0, "utf8");
const rows = output.match(/\bDCQ2_\w+/g) ?? [];
const failures = [];
for (const row of rows) {
  const match = /^DCQ2_([a-z]+)_(PASS|FAIL)$/.exec(row);
  if (!match || !expected.delete(match[1])) {
    failures.push("unexpected or repeated verdict");
  } else if (match[2] !== "PASS") {
    failures.push(match[1]);
  }
}
if (expected.size) failures.push("missing " + [...expected].join(", "));
if (failures.length) {
  console.error("FAIL Q.2 catalog — " + failures.join(", "));
  process.exitCode = 1;
} else {
  console.log("PASS Q.2 catalog — all eight security checks");
}
