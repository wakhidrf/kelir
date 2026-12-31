// kelir-barrel.mjs - barrel-file gate + codemod (barrel elimination).
//
//   node kelir-barrel.mjs [--apply] [--ignore=<s>]... [--root=<project>] [--json]
//
// A barrel is a file whose only job is to re-export from other modules:
//   - index.ts / index.tsx / index.mts / index.cts  (barrel by name), or
//   - any file made only of `export ... from` / `export { ... }` re-exports
//     (barrel by content), with no declarations, logic, or JSX.
//
// Barrels are banned in Kelir (AGENTS.md): import directly from the specific
// file so the dependency graph stays explicit and tree-shaking works. This gate
// keeps barrels from reappearing; when one is found, delete it and rewrite the
// imports to point at the concrete file each symbol came from.
//
//   --apply   delete each barrel and rewrite its importers to the concrete
//             file (dry-run by default; transactional - a failure rolls back).
//             Conservative: a barrel is only auto-rewritten when every symbol
//             is a named re-export from a single resolvable file. Barrels that
//             use `export *`, default, or namespace exports are left in place
//             (reported) for a manual fix.
//
// Scope: ALL of <project>/src, INCLUDING the kit at src/views/kelir. The kit is
// real code in this repo and must stay barrel-free too (the consolidation
// removed its barrels; this gate is the regression guard). No kit exclusion.
//
// Next.js App Router special files (route/page/layout/default/loading/error/
// global-error/not-found/template) are skipped: they must re-export handlers or
// pages at the top level, so they are not barrels in the banned sense.
//
// Escape hatch: `kelir-allow: <reason>` in the first 3 lines exempts a file
// (reported as ALLOW, never silent). A reason is required.
//
// No dependencies. Exits 1 when a barrel is found (dry-run) or on a failed
// apply; 0 when clean or after a successful --apply.
import {
  existsSync,
  readFileSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { parseAllowReason, printReport } from "../kelir-report.mjs";
import { TOOLS_VERSION } from "../kelir-version.mjs";
import {
  blankComments,
  findProjectRoot,
  listValue,
  rel,
  takeValue,
  walkSync,
} from "../shared/kelir-util.mjs";

const ROOT = takeValue(process.argv.slice(2), "--root") ?? findProjectRoot();
const SRC = join(ROOT, "src");
const KELIR = join(SRC, "views", "kelir");
const APPLY = process.argv.includes("--apply");

const EXT_RE = /\.(?:ts|tsx|mts|cts)$/;
const EXTS = [".ts", ".tsx", ".mts", ".cts"];
const DECLARATION_RE = /\.d\.(?:ts|mts|cts)$/;
const TEST_RE = /\.(?:test|spec|test-d)\.(?:ts|tsx|mts|cts)$/;
const INDEX_RE = /^index\.(?:ts|tsx|mts|cts)$/;
// Next.js App Router special files legitimately re-export HTTP methods / pages
// from route.ts / page.tsx etc.; they are not barrels in the banned sense.
const NEXT_SPECIAL_RE =
  /^(?:route|page|layout|default|loading|error|global-error|not-found|template)\.(?:ts|tsx|mts|cts)$/;
// Generated / vendored: not ours to edit.
const GENERATED = [
  join(KELIR, "kelir-integration", "antislop"), // upstream mirror (do not touch)
  join(SRC, "views", "kelir-docs.ts"), // generated from README/CHANGELOG
];
// --ignore <s> (repeatable): skip files/dirs whose path contains s.
const IGNORE = listValue(process.argv.slice(2), "--ignore");

if (!existsSync(SRC)) {
  console.error(
    "kelir-barrel: cannot find <project>/src at " +
      `${SRC}.\n` +
      "  Run this from the project root (or a consumer that places the kit at src/views/kelir).",
  );
  process.exit(2);
}

// export ... from "..." (export * / export * as ns / export { ... } / export type { ... })
const RE_EXPORT_RE =
  /export\s+(?:type\s+)?(?:\*(?:\s+as\s+[A-Za-z0-9_$]+)?|\{[\s\S]*?\})\s*from\s*["'][^"']+["']\s*;?/g;
// export { ... } / export type { ... } (bare re-export of imported names)
const BARE_EXPORT_RE = /export\s+(?:type\s+)?\{[\s\S]*?\}\s*;?/g;
// import ... from "..." (multi-line) and side-effect import "..."
const IMPORT_RE = /import\s+[\s\S]*?\s+from\s*["'][^"']+["']\s*;?/g;
const IMPORT_SIDE_EFFECT_RE = /import\s*["'][^"']+["']\s*;?/g;

// True when the file is ONLY re-exports (no declarations, no logic, no JSX).
// Conservative: a file must contain at least one re-export and nothing else
// once re-exports, bare re-exports, and imports are stripped.
function isPureReExport(src) {
  let s = blankComments(src);
  if (!/\bexport\b/.test(s)) return false;
  let count = 0;
  s = s.replace(RE_EXPORT_RE, () => {
    count++;
    return "";
  });
  s = s.replace(BARE_EXPORT_RE, () => {
    count++;
    return "";
  });
  if (count === 0) return false;
  s = s.replace(IMPORT_RE, "").replace(IMPORT_SIDE_EFFECT_RE, "");
  return s.replace(/;/g, "").trim() === "";
}

// kelir-allow: <reason> in the first 3 lines exempts a file (reported as ALLOW).
function allowReason(file) {
  const head = readFileSync(file, "utf8").split(/\r?\n/).slice(0, 3);
  for (const ln of head) {
    const reason = parseAllowReason(ln);
    if (reason) return reason;
  }
  return null;
}

const skipDir = (full) => IGNORE.some((s) => rel(ROOT, full).includes(s));
// Every source file (for finding importers) - includes Next special files like
// page.tsx, which are excluded from barrel *detection* but can still import.
const scanFiles = walkSync(SRC, { ext: EXT_RE, skipDir });
const files = scanFiles.filter(
  (f) =>
    !DECLARATION_RE.test(f) &&
    !TEST_RE.test(f) &&
    !NEXT_SPECIAL_RE.test(basename(f)) &&
    !GENERATED.some((g) => f.startsWith(g)),
);

const findings = [];
for (const file of files) {
  const base = basename(file);
  let rule = null;
  if (INDEX_RE.test(base)) {
    rule = "barrel-file"; // index.* by name (banned outright)
  } else if (isPureReExport(readFileSync(file, "utf8"))) {
    rule = "barrel-reexport"; // any file made only of re-exports
  }
  if (rule) findings.push({ file, rule, reason: allowReason(file) });
}

const errors = findings.filter((f) => !f.reason);
const allowed = findings.filter((f) => f.reason);

const posix = (p) => p.split(sep).join("/");
const stripExt = (p) =>
  EXTS.reduce((acc, e) => (acc.endsWith(e) ? acc.slice(0, -e.length) : acc), p);

// Resolve an import specifier (relative or @/) to an absolute file path, or null.
// A specifier may point at a file (with or without extension) or at a directory
// holding an index.* barrel (e.g. "@/lib" -> src/lib/index.ts).
function resolveSpec(fromFile, spec) {
  let abs;
  if (spec.startsWith("@/")) abs = join(SRC, spec.slice(2));
  else if (spec.startsWith("./") || spec.startsWith("../"))
    abs = resolve(dirname(fromFile), spec);
  else return null;
  const candidates = [abs, ...EXTS.map((e) => abs + e)];
  for (const e of EXTS) candidates.push(join(abs, `index${e}`));
  for (const cand of candidates) {
    if (existsSync(cand) && statSync(cand).isFile()) return cand;
  }
  return null;
}

// --- --apply: delete barrels + rewrite importers --------------------------
// named re-export: export { a, b as c } from "./x"
const RE_NAMED_RE =
  /export\s+(?:type\s+)?\{([\s\S]*?)\}\s*from\s*["']([^"']+)["']/g;
const STAR_RE = /export\s+(?:type\s+)?\*/;

// Build { exportedName -> absolute concrete file (no ext) } for a barrel, or
// null when it uses export * / default / namespace (not auto-rewritable).
function barrelSymbolMap(barrelFile) {
  const src = readFileSync(barrelFile, "utf8");
  if (STAR_RE.test(src)) return null;
  const map = new Map();
  for (const m of src.matchAll(RE_NAMED_RE)) {
    const spec = m[2];
    const abs = resolveSpec(barrelFile, spec);
    if (!abs) return null;
    const target = stripExt(abs);
    for (const raw of m[1].split(",")) {
      const entry = raw.trim();
      if (!entry) continue;
      const [orig, alias] = entry.split(/\s+as\s+/);
      const exported = (alias ?? orig).trim();
      map.set(exported, target);
    }
  }
  return map.size > 0 ? map : null;
}

// import clause -> { named: [{name}], typeOnly } or null when not a named import.
const IMPORT_FROM_RE =
  /import\s+(type\s+)?(\{[\s\S]*?\}|[A-Za-z0-9_$]+|\*\s+as\s+[A-Za-z0-9_$]+)\s+from\s*["']([^"']+)["']/g;

let fixed = 0;
let applyError = null;
const skipped = []; // barrels left for manual fix (with reason)
if (APPLY && errors.length > 0) {
  const touched = new Set(); // importer files to snapshot
  const plans = []; // { barrel, symbolMap, importers:[{file, edits}] }
  for (const { file: barrel } of errors) {
    const symbolMap = barrelSymbolMap(barrel);
    if (!symbolMap) {
      skipped.push({ barrel, reason: "uses export */default/namespace" });
      continue;
    }
    plans.push({ barrel, symbolMap, importers: [] });
  }
  // Find importers of each planned barrel.
  const planByBarrel = new Map(plans.map((p) => [p.barrel, p]));
  for (const file of scanFiles) {
    if (planByBarrel.has(file)) continue;
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(IMPORT_FROM_RE)) {
      const clause = m[2];
      const spec = m[3];
      const abs = resolveSpec(file, spec);
      if (!abs) continue;
      const plan = planByBarrel.get(abs);
      if (!plan) continue;
      if (m[1] || clause.startsWith("*") || !clause.startsWith("{")) {
        plan.importers.push({ file, unsupported: true });
        continue;
      }
      plan.importers.push({ file, clause, typeOnly: false });
      touched.add(file);
    }
  }
  const snapshot = new Map();
  for (const f of touched) snapshot.set(f, readFileSync(f, "utf8"));
  // Barrels are snapshotted too so a mid-run failure can recreate a deleted one.
  for (const plan of plans)
    snapshot.set(plan.barrel, readFileSync(plan.barrel, "utf8"));
  try {
    for (const plan of plans) {
      if (plan.importers.some((i) => i.unsupported)) {
        skipped.push({
          barrel: plan.barrel,
          reason: "default/namespace importer",
        });
        continue;
      }
      // Rewrite each importer's clause(s) that point at this barrel.
      for (const imp of plan.importers) {
        const src = readFileSync(imp.file, "utf8");
        const out = src.replace(
          IMPORT_FROM_RE,
          (full, typeKw, clause, spec) => {
            const abs = resolveSpec(imp.file, spec);
            if (abs !== plan.barrel) return full;
            const names = clause
              .slice(1, -1)
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
            const groups = new Map(); // targetFile -> [names]
            for (const name of names) {
              const target = plan.symbolMap.get(name);
              if (!target) return full; // unknown symbol: leave for manual fix
              if (!groups.has(target)) groups.set(target, []);
              groups.get(target).push(name);
            }
            const typePrefix = typeKw ? "type " : "";
            return [...groups]
              .map(
                ([target, ns]) =>
                  `import ${typePrefix}{ ${ns.join(", ")} } from "@/${posix(relative(SRC, target))}";`,
              )
              .join("\n");
          },
        );
        if (out !== src) {
          writeFileSync(imp.file, out);
          fixed++;
        }
      }
      unlinkSync(plan.barrel);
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
const remaining = applied ? skipped.length : errors.length;
const status = applyError
  ? "FAIL"
  : applied
    ? remaining > 0
      ? "FAIL"
      : "OK"
    : errors.length > 0
      ? "FAIL"
      : "OK";

printReport({
  gate: "kelir-barrel",
  version: TOOLS_VERSION,
  status,
  counts: {
    error: status === "FAIL" ? Math.max(remaining, applyError ? 1 : 0) : 0,
    warn: 0,
    allow: allowed.length,
    ...(fixed > 0 ? { fixed } : {}),
  },
  rows: [
    ...allowed.map((f) => ({
      level: "ALLOW",
      location: rel(ROOT, f.file),
      rule: f.rule,
      message:
        f.rule === "barrel-file"
          ? "index.* barrel by name"
          : "pure re-export barrel",
      suggestion: f.reason,
    })),
    ...skipped.map((s) => ({
      level: "ERROR",
      location: rel(ROOT, s.barrel),
      rule: "barrel-reexport",
      message: "barrel not auto-rewritable",
      suggestion: `manual fix (${s.reason})`,
    })),
    ...(!applied
      ? errors
          .filter((f) => !skipped.some((s) => s.barrel === f.file))
          .map((f) => ({
            level: "ERROR",
            location: rel(ROOT, f.file),
            rule: f.rule,
            message:
              f.rule === "barrel-file"
                ? "index.* barrel by name"
                : "pure re-export barrel",
            suggestion: applied
              ? "rewritten to concrete files"
              : "delete it and import directly from the specific file (no barrel)",
          }))
      : []),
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
  emptyText: "(no barrel files)",
  scope: {
    "files scanned": files.length,
    barrels: findings.length,
    mode: APPLY ? "apply" : "dry-run",
    "imports rewritten": fixed,
  },
});
if (status === "FAIL") process.exit(1);
