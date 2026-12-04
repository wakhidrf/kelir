// kelir-quality.mjs - umbrella client-app quality gate (issue #183).
//
//   node src/views/kelir/kelir-integration/scripts/kelir-quality.mjs
//        [--strict] [--warn-only] [--json] [--root <dir>] [--ignore <s>]...
//
// One namespace, one aggregated report, one exit for CI. Runs the focused
// sub-checks and combines their exit codes:
//
//   kelir-swr   data/caching + loading UX (keepPreviousData, debounce, skeleton)
//   kelir-perf  render/network (img dimensions, font blocking, inline .map())
//
// Sub-gates stay separate scripts (maintainable); this umbrella only aggregates.
// `--strict` (default) turns WARN into exit 1; `--warn-only` drops it so WARN
// findings do not fail the run (ERRORs still do). Infra/server metrics are out of
// scope here: this gate measures client/app code only.
//
// No dependencies. Exits 1 when any sub-gate fails, 2 on bad usage.
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BOLD, printTable, RESET } from "./kelir-report.mjs";
import { TOOLS_VERSION } from "./kelir-version.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

const SUB = [
  { id: "kelir-swr", file: "tooling/kelir-swr.mjs" },
  { id: "kelir-perf", file: "tooling/kelir-perf.mjs" },
];

const argv = process.argv.slice(2);
const warnOnly = argv.includes("--warn-only");
const forward = argv.filter((a) => a !== "--warn-only");
if (warnOnly) {
  const i = forward.indexOf("--strict");
  if (i >= 0) forward.splice(i, 1);
} else if (!forward.includes("--strict")) {
  forward.push("--strict");
}

const results = [];
console.log(`${BOLD}kelir-quality v${TOOLS_VERSION}${RESET}`);
console.log(
  `Umbrella over ${SUB.length} sub-gate(s)` +
    (warnOnly ? " [warn-only]" : "") +
    (forward.length > 0 ? ` with ${forward.join(" ")}` : "") +
    ".",
);
console.log("");

for (const sub of SUB) {
  const run = spawnSync(process.execPath, [join(HERE, sub.file), ...forward], {
    stdio: "inherit",
  });
  results.push({
    gate: sub.id,
    status: run.status === 0 ? "OK" : "FAIL",
    exit: run.status,
  });
}

const failed = results.filter((r) => r.status !== "OK");

console.log("");
console.log(`${BOLD}SUMMARY${RESET}`);
printTable(
  [
    { key: "gate", label: "GATE" },
    { key: "status", label: "STATUS" },
    { key: "exit", label: "EXIT" },
  ],
  results.map((r) => ({
    gate: r.gate,
    status: r.status,
    exit: r.exit === null ? "spawn error" : r.exit,
  })),
);

if (failed.length > 0) {
  console.log("");
  console.log(
    `${failed.length} sub-gate(s) failed: ${failed.map((r) => r.gate).join(", ")}`,
  );
  process.exit(1);
}
