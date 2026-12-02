// kelir-gang.mjs - file-grouping codemod (issue #110).
//
// Groups flat files in a directory into per-family subfolders and rewrites the
// imports that point at them, so a project can tidy a mega-directory the same
// way Kelir does (markdown-*, app-*, home-* -> <family>/<family>-*).
//
// A "family" is the token before the first "-": markdown-blocks.tsx -> markdown.
// Files without a "-" form a one-file family and are skipped unless --min=1.
// The original files are MOVED (not copied) into <dir>/<family>/; no index.ts
// is created (barrels are banned) and consumers keep importing the concrete
// file, now one level deeper.
//
// Usage:
//   node kelir-gang.mjs --dir=src/controllers [--apply] [--min=2]
//                        [--by=prefix] [--config=file.json] [--root=<project>]
//
//   --dir     directory to group (scanned top-level only). Required.
//   --apply   perform the moves + import rewrites. Without it: dry-run plan.
//   --min     minimum files in a family to group it (default 2).
//   --by      grouping rule: prefix (default) | config.
//   --config  JSON { "<fileBase>": "<family>" } used with --by=config.
//   --root    project root (contains src/). Default: walk up from --dir.
//
// Rewrites both "@/..." alias imports and relative imports across the project's
// src tree. No dependencies. Exits 0 on success (2 on bad usage / IO error).
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from "node:fs";
import {
  basename,
  dirname,
  extname,
  join,
  relative,
  resolve,
  sep,
} from "node:path";
import { printReport } from "../kelir-report.mjs";
import { TOOLS_VERSION } from "../kelir-version.mjs";

const EXTS = [".ts", ".tsx", ".mts", ".cts"];
const SKIP = new Set(["index.ts", "index.tsx", "index.mts", "index.cts"]);

function arg(name) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : undefined;
}
const hasFlag = (name) => process.argv.includes(`--${name}`);

const dirArg = arg("dir");
if (!dirArg) {
  console.error("kelir-gang: --dir=<path> is required.");
  process.exit(2);
}
const MIN = Number(arg("min") ?? "2");
if (!Number.isInteger(MIN) || MIN < 1) {
  console.error(
    `kelir-gang: --min must be an integer > 0 (got '${arg("min")}').`,
  );
  process.exit(2);
}
const BY = arg("by") ?? "prefix";
if (BY !== "prefix" && BY !== "config") {
  console.error(`kelir-gang: --by must be 'prefix' or 'config' (got '${BY}').`);
  process.exit(2);
}

const DIR = resolve(process.cwd(), dirArg);
if (!existsSync(DIR) || !statSync(DIR).isDirectory()) {
  console.error(`kelir-gang: --dir not found or not a directory: ${DIR}`);
  process.exit(2);
}

// Project root = nearest ancestor that contains src/; srcRoot = <root>/src.
function findRoot(start) {
  let cur = start;
  for (;;) {
    if (existsSync(join(cur, "src"))) return cur;
    const up = dirname(cur);
    if (up === cur) return null;
    cur = up;
  }
}
const ROOT = arg("root") ? resolve(process.cwd(), arg("root")) : findRoot(DIR);
const SRC = ROOT ? join(ROOT, "src") : null;

const rel = (p) => relative(process.cwd(), p).split(sep).join("/");
const posix = (p) => p.split(sep).join("/");

// A config override maps a file base name (no extension) to a family.
let config = {};
if (BY === "config") {
  const cfgPath = arg("config");
  if (!cfgPath || !existsSync(resolve(process.cwd(), cfgPath))) {
    console.error(
      "kelir-gang: --by=config needs an existing --config=<file.json>.",
    );
    process.exit(2);
  }
  config = JSON.parse(readFileSync(resolve(process.cwd(), cfgPath), "utf8"));
}

// Scan top-level files only (a subfolder is already grouped).
const files = readdirSync(DIR)
  .filter((n) => EXTS.includes(extname(n)) && !SKIP.has(n))
  .map((n) => join(DIR, n));

const familyOf = (file) => {
  const base = basename(file, extname(file));
  if (BY === "config") return config[base];
  const dash = base.indexOf("-");
  return dash === -1 ? base : base.slice(0, dash);
};

// Bucket by family, keep only families with >= MIN files.
const groups = new Map();
for (const file of files) {
  const fam = familyOf(file);
  if (!fam) continue;
  if (!groups.has(fam)) groups.set(fam, []);
  groups.get(fam).push(file);
}
const plan = [...groups.entries()]
  .filter(([, fs]) => fs.length >= MIN)
  .sort((a, b) => a[0].localeCompare(b[0]));

// movedMap: absolute old path -> absolute new path (for the import rewrite).
const movedMap = new Map();
const rows = [];
for (const [fam, fs] of plan) {
  const sub = join(DIR, fam);
  for (const file of fs) {
    const target = join(sub, file.slice(DIR.length + 1));
    if (existsSync(target)) {
      rows.push({
        level: "ERROR",
        location: rel(file),
        rule: "collision",
        message: `target exists: ${rel(target)}`,
        suggestion: "rename or remove the existing file",
      });
      continue;
    }
    movedMap.set(file, target);
    rows.push({
      level: hasFlag("apply") ? "MOVED" : "PLAN",
      location: rel(file),
      rule: "group",
      message: `-> ${rel(target)}`,
      suggestion: `family '${fam}' (${fs.length} files)`,
    });
  }
}

// Resolve an import specifier to an absolute file path, or null.
function resolveSpec(fromFile, spec) {
  let abs;
  if (spec.startsWith("@/")) {
    if (!SRC) return null;
    abs = join(SRC, spec.slice(2));
  } else if (spec.startsWith("./") || spec.startsWith("../")) {
    abs = resolve(dirname(fromFile), spec);
  } else return null;
  for (const cand of [abs, ...EXTS.map((e) => abs + e)]) {
    if (existsSync(cand) && statSync(cand).isFile()) return cand;
  }
  return null;
}

// Rewrite every import/export specifier under src that points at a moved file.
function rewriteImports() {
  if (!SRC || !existsSync(SRC)) return 0;
  let touched = 0;
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      if (name === "node_modules" || name === ".next" || name === ".git")
        continue;
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (EXTS.includes(extname(name))) rewriteFile(full);
    }
  };
  const specRe = /(\bfrom\s*["']|\bimport\s*\(?\s*["'])([^"']+)(["'])/g;
  function rewriteFile(file) {
    const src = readFileSync(file, "utf8");
    let changed = false;
    const out = src.replace(specRe, (m, pre, spec, post) => {
      const abs = resolveSpec(file, spec);
      if (!abs || !movedMap.has(abs)) return m;
      const newAbs = movedMap.get(abs);
      const newNoExt = EXTS.reduce(
        (p, e) => (p.endsWith(e) ? p.slice(0, -e.length) : p),
        newAbs,
      );
      const importerDir = dirname(file); // file itself does not move here
      let next;
      if (spec.startsWith("@/")) next = `@/${posix(relative(SRC, newNoExt))}`;
      else {
        const r = posix(relative(importerDir, newNoExt));
        next = r.startsWith(".") ? r : `./${r}`;
      }
      changed = true;
      return pre + next + post;
    });
    if (changed) {
      writeFileSync(file, out);
      touched++;
    }
  }
  walk(SRC);
  return touched;
}

const collisions = rows.filter((r) => r.level === "ERROR").length;
let touched = 0;
if (hasFlag("apply") && collisions === 0 && movedMap.size > 0) {
  touched = rewriteImports();
  for (const [fam] of plan) {
    const sub = join(DIR, fam);
    if (!existsSync(sub)) mkdirSync(sub);
  }
  for (const [from, to] of movedMap) {
    renameSync(from, to);
  }
}

printReport({
  gate: "kelir-gang",
  version: TOOLS_VERSION,
  status: collisions > 0 ? "FAIL" : "OK",
  counts: {
    error: collisions,
    warn: 0,
    allow: 0,
    ...(hasFlag("apply") ? { fixed: movedMap.size } : {}),
  },
  rows,
  scope: {
    dir: rel(DIR),
    families: plan.length,
    files: movedMap.size,
    mode: hasFlag("apply") ? "apply" : "dry-run",
    "imports rewritten": touched,
  },
  emptyText: `(no family has >= ${MIN} files)`,
});
if (collisions > 0) process.exit(1);
