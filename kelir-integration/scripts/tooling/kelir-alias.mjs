// kelir-alias.mjs - absolute-import gate + codemod (issue #110).
//
// Every import under <project>/src must use the "@/" alias; relative imports
// ("./", "../") are rejected. The vendored kit at src/views/kelir is exempt
// because it uses relative imports internally by design (a self-contained
// component library, ~458 relative imports); forcing @/ there is out of scope.
//
// Usage:
//   node kelir-alias.mjs [--apply] [--root=<project>] [--ignore=<s>]... [--json]
//
//   --apply   rewrite every flagged relative import to the "@/" alias
//             (dry-run by default; transactional - a failure rolls back).
//
// No dependencies. Exits 1 when a violation is found (dry-run) or on a failed
// apply; 0 when clean or after a successful --apply.
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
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
const APPLY = process.argv.includes("--apply");

const EXT_RE = /\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;
const EXTS = [".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs"];
const RELATIVE_RE =
  /(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)(["'])(\.{1,2}\/[^"']+)\1/g;
// Same shape as RELATIVE_RE but the leading keyword is captured so a rewrite can
// keep it verbatim: [1]=prefix, [2]=quote, [3]=specifier.
const SPEC_RE =
  /(\bfrom\s+|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)(["'])(\.{1,2}\/[^"']+)\2/g;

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
function allowReason(source, line, file) {
  return allowReasonNear(source.split(/\r?\n/), line, 2, {
    root: ROOT,
    file,
    relPath: rel(ROOT, file),
    gate: "kelir-alias",
  });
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
      reason: allowReason(source, line, file),
    });
  }
}

const blocked = offenders.filter((o) => !o.reason);
const allowed = offenders.filter((o) => o.reason);

const posix = (p) => p.split(sep).join("/");
const stripExt = (p) =>
  EXTS.reduce((acc, e) => (acc.endsWith(e) ? acc.slice(0, -e.length) : acc), p);

// Resolve a relative specifier to an absolute file path, or null.
function resolveSpec(fromFile, spec) {
  const abs = resolve(dirname(fromFile), spec);
  for (const cand of [abs, ...EXTS.map((e) => abs + e)]) {
    if (existsSync(cand) && statSync(cand).isFile()) return cand;
  }
  return null;
}

// --- --apply: rewrite flagged relative imports to the @/ alias ------------
let fixed = 0;
let applyError = null;
if (APPLY && blocked.length > 0) {
  const byFile = new Map();
  for (const o of blocked) {
    if (!byFile.has(o.file)) byFile.set(o.file, o);
  }
  const snapshot = new Map();
  for (const file of byFile.keys())
    snapshot.set(file, readFileSync(file, "utf8"));
  try {
    for (const file of byFile.keys()) {
      const src = readFileSync(file, "utf8");
      const out = src.replace(SPEC_RE, (m, pre, quote, spec) => {
        const abs = resolveSpec(file, spec);
        if (!abs) return m;
        const alias = `@/${posix(relative(SRC, stripExt(abs)))}`;
        return pre + quote + alias + quote;
      });
      if (out !== src) {
        writeFileSync(file, out);
        fixed++;
      }
    }
  } catch (e) {
    for (const [p, c] of snapshot) {
      try {
        writeFileSync(p, c);
      } catch {
        /* best-effort rollback */
      }
    }
    fixed = 0;
    applyError = e;
  }
}

const applied = APPLY && !applyError;
const status = applyError
  ? "FAIL"
  : applied
    ? "OK"
    : blocked.length
      ? "FAIL"
      : "OK";

printReport({
  gate: "kelir-alias",
  version: TOOLS_VERSION,
  status,
  counts: {
    error: applied ? 0 : blocked.length,
    warn: 0,
    allow: allowed.length,
    ...(fixed > 0 ? { fixed } : {}),
  },
  rows: [
    ...allowed.map((o) => ({
      level: "ALLOW",
      location: `${rel(ROOT, o.file)}:${o.line}`,
      rule: "relative-import",
      message: `relative import '${o.spec}'`,
      suggestion: o.reason,
    })),
    ...blocked.map((o) => ({
      level: applied ? "FIXED" : "ERROR",
      location: `${rel(ROOT, o.file)}:${o.line}`,
      rule: "relative-import",
      message: `relative import '${o.spec}'`,
      suggestion: applied
        ? "rewritten to the @/ alias"
        : "use the @/ alias (see tsconfig paths)",
    })),
    ...(applyError
      ? [
          {
            level: "ERROR",
            location: rel(ROOT, ROOT),
            rule: "apply",
            message: `apply failed, rolled back: ${applyError.message}`,
            suggestion: "fix the error and re-run",
          },
        ]
      : []),
  ],
  json: process.argv.includes("--json"),
  emptyText: "(all imports use the @/ alias)",
  scope: {
    "files scanned": files.length,
    mode: APPLY ? "apply" : "dry-run",
    "imports rewritten": fixed,
  },
});
if (applyError || (!APPLY && blocked.length > 0)) process.exit(1);
