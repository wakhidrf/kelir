// kelir-alias.mjs - absolute-import gate (issue #110).
//
// Every import under <project>/src must use the "@/" alias; relative imports
// ("./", "../") are rejected. The vendored kit at src/views/kelir is exempt
// because it uses relative imports internally by design (a self-contained
// component library, ~458 relative imports); forcing @/ there is out of scope.
//
// No dependencies. Exits 1 when a violation is found.
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, sep } from "node:path";
import { allowReasonNear, printReport } from "../kelir-report.mjs";
import { TOOLS_VERSION } from "../kelir-version.mjs";
import {
  blankComments,
  findProjectRoot,
  lineAt,
  listValue,
  rel,
  takeValue,
  walkAsync,
} from "../shared/kelir-util.mjs";

const ROOT = takeValue(process.argv.slice(2), "--root") ?? findProjectRoot();
const SRC = join(ROOT, "src");
const KIT = join(SRC, "views", "kelir");

const EXT_RE = /\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;
const RELATIVE_RE =
  /(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)(["'])(\.{1,2}\/[^"']+)\1/g;

if (!existsSync(SRC)) {
  console.error(
    "kelir-alias: cannot find <project>/src at " +
      `${SRC}.\n` +
      "  Run this from a consumer project that uses Kelir.",
  );
  process.exit(2);
}

const inKit = (p) => p === KIT || p.startsWith(KIT + sep);
// --ignore <s> (repeatable): skip files/dirs whose path contains s.
const IGNORE = listValue(process.argv.slice(2), "--ignore");
const skipDir = (full) =>
  inKit(full) || IGNORE.some((s) => rel(ROOT, full).includes(s));

const files = await walkAsync(SRC, { ext: EXT_RE, skipDir });
const offenders = [];

// kelir-allow: <reason> on the flagged line or up to 2 lines above it.
// Parsing lives in kelir-report.mjs so CRLF checkouts keep working (issue #118).
function allowReason(source, line) {
  return allowReasonNear(source.split(/\r?\n/), line);
}

for (const file of files) {
  const source = await readFile(file, "utf8");
  const scanned = blankComments(source);
  for (const match of scanned.matchAll(RELATIVE_RE)) {
    const line = lineAt(source, match.index);
    offenders.push({
      file,
      line,
      spec: match[2],
      reason: allowReason(source, line),
    });
  }
}

const blocked = offenders.filter((o) => !o.reason);
const allowed = offenders.filter((o) => o.reason);

printReport({
  gate: "kelir-alias",
  version: TOOLS_VERSION,
  status: blocked.length > 0 ? "FAIL" : "OK",
  counts: { error: blocked.length, warn: 0, allow: allowed.length },
  rows: [
    ...allowed.map((o) => ({
      level: "ALLOW",
      location: `${rel(ROOT, o.file)}:${o.line}`,
      rule: "relative-import",
      message: `relative import '${o.spec}'`,
      suggestion: o.reason,
    })),
    ...blocked.map((o) => ({
      level: "ERROR",
      location: `${rel(ROOT, o.file)}:${o.line}`,
      rule: "relative-import",
      message: `relative import '${o.spec}'`,
      suggestion: "use the @/ alias (see tsconfig paths)",
    })),
  ],
  json: process.argv.includes("--json"),
  emptyText: "(all imports use the @/ alias)",
  scope: { "files scanned": files.length },
});
if (blocked.length > 0) process.exit(1);
