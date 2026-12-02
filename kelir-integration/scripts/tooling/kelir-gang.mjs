// kelir-gang.mjs - project-wide file-grouping codemod (issue #110).
//
// Two phases run in one command:
//   A. Regenerate <root>/project-tree.txt - an indented tree of the project
//      with heavy dirs (node_modules, .next, ...) excluded.
//   B. Parse that tree, detect directories whose DIRECT code files cluster into
//      families (the token before the first "-"), then PLAN or APPLY moves into
//      <dir>/<family>/<file>, rewriting "@/..." and relative imports.
//
// With --smart it also fixes confusing / non-proportional folder names (not
// kebab-case, too long, or a generic name like "misc"/"utils") by renaming the
// folder to a normalized kebab-case name, moving every file under it and
// rewriting the imports that cross the old path.
//
// A "family" is the token before the first "-": markdown-blocks.tsx -> markdown.
// Files without a "-" form a one-file family and are skipped unless --min=1.
// The original files are MOVED (not copied) into <dir>/<family>/; no index.ts
// is created (barrels are banned) and consumers keep importing the concrete
// file, now one level deeper.
//
// Usage:
//   node kelir-gang.mjs [--apply] [--min=2] [--by=prefix|config]
//                       [--config=file.json] [--root=<project>]
//                       [--tree=<path>] [--skip=<substr>]...
//                       [--smart] [--max-name=24]
//
//   --apply     perform the moves + import rewrites. Without it: dry-run plan.
//   --min       minimum files in a family to group it (default 2).
//   --by        grouping rule: prefix (default) | config.
//   --config    JSON { "<fileBase>": "<family>" } used with --by=config.
//   --root      project root (contains src/). Default: nearest ancestor with src/.
//   --tree      tree file path (default <root>/project-tree.txt).
//   --skip      substring; skip any directory whose path contains it (repeatable).
//               Added to the built-in flat-dir skips (kelir-kit, kelir-dev,
//               kelir-integration/scripts, kelir-design/themes) and any
//               "kelir-gang": { "skip": [...] } list in <root>/.kelirrc.
//   --smart     also fix confusing / non-proportional folder names (kebab-case,
//               <= --max-name chars, not a generic name like "misc"/"utils").
//   --max-name  max folder-name length before it is "too long" (default 24).
//
// The directory that holds this script is always skipped (anti self-regroup).
// Files are never grouped when they are Next.js special files (layout, page,
// route, ...), test files (*.test/ *.spec/ *.test-d.), or already live in a
// folder named after their family (context-menu/ holds the "context" family).
// --apply is transactional: a failure mid-run rolls every rename and rewrite
// back, so the tree is left exactly as it was. Rewrites both "@/..." alias
// imports and relative imports across the project. No dependencies. Exits 0 on
// success (2 on bad usage / IO error, 1 on collision or failed apply).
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
import { fileURLToPath } from "node:url";
import { loadConfig, skipBy } from "../kelir-config.mjs";
import { printReport } from "../kelir-report.mjs";
import { TOOLS_VERSION } from "../kelir-version.mjs";

const EXTS = [".ts", ".tsx", ".mts", ".cts"];
const SKIP_FILES = new Set(["index.ts", "index.tsx", "index.mts", "index.cts"]);
const EXCLUDE_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  "dist",
  "build",
  "out",
  "coverage",
  ".vitest",
  "strix_runs",
  ".shots",
  ".vercel",
  ".pnp",
  ".yarn",
]);
const EXCLUDE_FILE_RE = /\.tsbuildinfo$|^next-env\.d\.ts$|^\.env/;
const TREE_HEADER = "# kelir-gang tree v1";
const HERE = dirname(fileURLToPath(import.meta.url));

function arg(name) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : undefined;
}
function allArgs(name) {
  return process.argv
    .filter((a) => a.startsWith(`--${name}=`))
    .map((a) => a.slice(name.length + 3));
}
const hasFlag = (name) => process.argv.includes(`--${name}`);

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
const SKIPS = allArgs("skip");
const SMART = hasFlag("smart");
const MAX_NAME = Number(arg("max-name") ?? "24");
if (!Number.isInteger(MAX_NAME) || MAX_NAME < 4) {
  console.error(
    `kelir-gang: --max-name must be an integer >= 4 (got '${arg("max-name")}').`,
  );
  process.exit(2);
}

// Folder names a senior dev would call ambiguous / non-descriptive.
const GENERIC_DIRS = new Set([
  "misc",
  "stuff",
  "things",
  "temp",
  "tmp",
  "data",
  "common",
  "shared",
  "util",
  "utils",
  "helper",
  "helpers",
  "file",
  "files",
  "new",
  "old",
  "copy",
  "final",
  "v1",
  "v2",
  "other",
  "others",
  "random",
  "foo",
  "bar",
  "baz",
  "extra",
  "extras",
  "archive",
]);
// Never renamed: the project root, src, and framework entry folders.
const PROTECTED_DIRS = new Set(["src", "app", "pages"]);
// Directories Kelir ships flat on purpose - never regrouped. Override via --skip.
const DEFAULT_SKIPS = [
  "kelir-kit",
  "kelir-dev",
  "kelir-integration/scripts",
  "kelir-design/themes",
];
// Next.js App Router special files - must stay at their route's root.
const NEXT_CONVENTION = new Set([
  "layout",
  "page",
  "route",
  "loading",
  "error",
  "global-error",
  "not-found",
  "template",
  "default",
  "head",
  "icon",
  "apple-icon",
  "opengraph-image",
  "manifest",
  "robots",
  "sitemap",
  "middleware",
  "instrumentation",
]);
// Test files are conventionally flat / colocated - never grouped.
const TEST_RE = /(\.|-)(test|spec)(-d)?\./;

// Project root = --root, else nearest ancestor (from cwd) that contains src/.
function findRoot(start) {
  let cur = start;
  for (;;) {
    if (existsSync(join(cur, "src"))) return cur;
    const up = dirname(cur);
    if (up === cur) return null;
    cur = up;
  }
}
const ROOT = arg("root")
  ? resolve(process.cwd(), arg("root"))
  : findRoot(process.cwd());
if (!ROOT) {
  console.error(
    "kelir-gang: no project root found (no ancestor with src/). Use --root=<project>.",
  );
  process.exit(2);
}
const SRC = join(ROOT, "src");
const TREE = arg("tree")
  ? resolve(process.cwd(), arg("tree"))
  : join(ROOT, "project-tree.txt");

// Per-project .kelirrc: extra path substrings kelir-gang must ignore.
const kelirConfig = loadConfig({ root: ROOT });
if (kelirConfig.error) {
  console.error(`kelir-gang: ${kelirConfig.error}`);
  process.exit(2);
}
for (const note of kelirConfig.invalid) console.warn(`kelir: ${note}`);
const CONFIG_SKIPS = skipBy(kelirConfig, "kelir-gang");

const rel = (p) => relative(process.cwd(), p).split(sep).join("/");
const posix = (p) => p.split(sep).join("/");

// A config override maps a file base name (no extension) to a family.
let familyConfig = {};
if (BY === "config") {
  const cfgPath = arg("config");
  if (!cfgPath || !existsSync(resolve(process.cwd(), cfgPath))) {
    console.error(
      "kelir-gang: --by=config needs an existing --config=<file.json>.",
    );
    process.exit(2);
  }
  familyConfig = JSON.parse(
    readFileSync(resolve(process.cwd(), cfgPath), "utf8"),
  );
}

// --- Phase A: regenerate the project tree -------------------------------
function generateTree(root, outPath) {
  const outName = basename(outPath);
  const walk = (dir, indent) => {
    const entries = readdirSync(dir, { withFileTypes: true });
    const dirs = [];
    const codeFiles = [];
    let other = 0;
    for (const e of entries) {
      if (e.isDirectory()) {
        if (!EXCLUDE_DIRS.has(e.name)) dirs.push(e.name);
      } else if (e.isFile()) {
        if (EXCLUDE_FILE_RE.test(e.name) || e.name === outName) continue;
        if (EXTS.includes(extname(e.name)) && !SKIP_FILES.has(e.name))
          codeFiles.push(e.name);
        else other++;
      }
    }
    dirs.sort((a, b) => a.localeCompare(b));
    codeFiles.sort((a, b) => a.localeCompare(b));
    const lines = [];
    for (const f of codeFiles) lines.push(`${" ".repeat(indent)}${f}`);
    let code = codeFiles.length;
    let oth = other;
    for (const d of dirs) {
      const sub = walk(join(dir, d), indent + 2);
      lines.push(
        `${" ".repeat(indent)}${d}/ [${sub.code} code, ${sub.other} other]`,
      );
      lines.push(...sub.lines);
      code += sub.code;
      oth += sub.other;
    }
    return { lines, code, other: oth };
  };
  const info = walk(root, 2);
  writeFileSync(outPath, `${TREE_HEADER} ${root}\n${info.lines.join("\n")}\n`);
}

// --- Phase B: parse the tree back into absolute code-file lists ---------
function parseTree(treePath) {
  const raw = readFileSync(treePath, "utf8").split(/\r?\n/);
  const dirs = new Map(); // absolute dir -> absolute code file paths
  const stack = []; // { indent, path }
  for (const line of raw) {
    if (!line.trim() || line.startsWith("#")) continue;
    const indent = line.length - line.trimStart().length;
    const body = line.trim();
    while (stack.length && stack[stack.length - 1].indent >= indent)
      stack.pop();
    if (body.endsWith("/") || body.includes(" [")) {
      const dirName = body.split(" [")[0].replace(/\/$/, "");
      const parent = stack.length ? stack[stack.length - 1].path : ROOT;
      const full = join(parent, dirName);
      if (!dirs.has(full)) dirs.set(full, []);
      stack.push({ indent, path: full });
    } else if (stack.length) {
      const parent = stack[stack.length - 1].path;
      dirs.get(parent).push(join(parent, body));
    }
  }
  return dirs;
}

generateTree(ROOT, TREE);
const dirs = parseTree(TREE);

const familyOf = (file) => {
  const base = basename(file, extname(file));
  if (BY === "config") return familyConfig[base];
  const dash = base.indexOf("-");
  return dash === -1 ? base : base.slice(0, dash);
};

// A directory is skipped when it holds this script, matches a default flat
// dir, a .kelirrc skip, or a --skip substring.
const skipMatch = (dir) => {
  const p = posix(dir);
  if (p === posix(HERE)) return true;
  return [...DEFAULT_SKIPS, ...CONFIG_SKIPS, ...SKIPS].some((s) =>
    p.includes(s),
  );
};

// First token of a folder name ("context-menu" -> "context"): a folder whose
// first token equals a family is already that family's folder.
const familyOfDir = (dir) => {
  const base = basename(dir);
  const dash = base.indexOf("-");
  return dash === -1 ? base : base.slice(0, dash);
};

// --- Smart foldering: normalize confusing / non-proportional names -------
function normalizeName(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Reason the folder name is confusing, or null when it is fine.
function badNameReason(name) {
  if (name !== normalizeName(name)) return "not kebab-case";
  if (name.length > MAX_NAME) return `too long (> ${MAX_NAME})`;
  if (name.length <= 1) return "too short";
  if (GENERIC_DIRS.has(name)) return "generic/ambiguous";
  return null;
}

const dirRenames = new Map(); // absolute old dir -> absolute new dir
const rows = [];
if (SMART) {
  for (const dir of dirs.keys()) {
    if (dir === ROOT || dir === SRC) continue;
    const name = basename(dir);
    // Skip dot dirs and anything under them (.github, .kilo, .vscode, ...).
    if (
      posix(relative(ROOT, dir))
        .split("/")
        .some((s) => s.startsWith("."))
    )
      continue;
    if (PROTECTED_DIRS.has(name) || skipMatch(dir)) continue;
    const reason = badNameReason(name);
    if (!reason) continue;
    const good = normalizeName(name);
    if (good && good !== name && !GENERIC_DIRS.has(good)) {
      const target = join(dirname(dir), good);
      if (existsSync(target)) {
        rows.push({
          level: "ERROR",
          location: rel(dir),
          rule: "folder-collision",
          message: `cannot rename to '${good}': target exists`,
          suggestion: "rename or remove the existing folder",
        });
      } else {
        dirRenames.set(dir, target);
      }
    } else {
      rows.push({
        level: "WARN",
        location: rel(dir),
        rule: "folder-name",
        message: `${reason}: '${name}'`,
        suggestion: "rename manually (no safe automatic name)",
      });
    }
  }
}

// A directory is affected when it is renamed, or lives under a renamed one.
const isUnderRename = (dir) => {
  const p = posix(dir);
  for (const old of dirRenames.keys()) {
    const o = posix(old);
    if (p === o || p.startsWith(`${o}/`)) return true;
  }
  return false;
};

// Detect candidate families project-wide (direct code files only). A file is
// left alone when it is a Next convention file, a test file, or its family
// already names the folder (the directory is that family's folder).
const plan = [];
for (const [dir, files] of dirs) {
  if (skipMatch(dir) || isUnderRename(dir)) continue;
  const dirFam = familyOfDir(dir);
  const groups = new Map();
  for (const file of files) {
    const base = basename(file, extname(file));
    if (NEXT_CONVENTION.has(base) || TEST_RE.test(base)) continue;
    const fam = familyOf(file);
    if (!fam || fam === dirFam) continue;
    if (!groups.has(fam)) groups.set(fam, []);
    groups.get(fam).push(file);
  }
  for (const [fam, fs] of groups) {
    if (fs.length >= MIN) plan.push({ dir, fam, files: fs });
  }
}
plan.sort((a, b) => a.dir.localeCompare(b.dir) || a.fam.localeCompare(b.fam));

// movedMap: absolute old path -> absolute new path (for the import rewrite).
// Folder renames contribute every code file beneath the renamed directory.
const movedMap = new Map();
for (const [oldDir, newDir] of dirRenames) {
  const oldP = posix(oldDir);
  for (const [d, fs] of dirs) {
    const dp = posix(d);
    if (dp !== oldP && !dp.startsWith(`${oldP}/`)) continue;
    for (const file of fs) {
      movedMap.set(file, join(newDir, relative(oldDir, file)));
    }
  }
  rows.push({
    level: hasFlag("apply") ? "MOVED" : "PLAN",
    location: rel(oldDir),
    rule: "folder",
    message: `-> ${rel(newDir)}`,
    suggestion: `rename folder (${badNameReason(basename(oldDir))})`,
  });
}
for (const { dir, fam, files } of plan) {
  const sub = join(dir, fam);
  for (const file of files) {
    const target = join(sub, basename(file));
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
      suggestion: `family '${fam}' (${files.length} files)`,
    });
  }
}

// Resolve an import specifier to an absolute file path, or null.
function resolveSpec(fromFile, spec) {
  let abs;
  if (spec.startsWith("@/")) {
    abs = join(SRC, spec.slice(2));
  } else if (spec.startsWith("./") || spec.startsWith("../")) {
    abs = resolve(dirname(fromFile), spec);
  } else return null;
  for (const cand of [abs, ...EXTS.map((e) => abs + e)]) {
    if (existsSync(cand) && statSync(cand).isFile()) return cand;
  }
  return null;
}

// Rewrite import/export specifiers across the project (src + tests + ...). Two
// cases are handled:
//   - a file that stays put: only specifiers pointing at a moved file change;
//   - a file that moves: EVERY relative specifier is rebased onto the new
//     location (its own depth changed), and moved targets are followed.
function rewriteImports() {
  if (!existsSync(ROOT)) return 0;
  let touched = 0;
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      if (EXCLUDE_DIRS.has(name)) continue;
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (EXTS.includes(extname(name))) rewriteFile(full);
    }
  };
  const specRe = /(\bfrom\s*["']|\bimport\s*\(?\s*["'])([^"']+)(["'])/g;
  function rewriteFile(file) {
    const src = readFileSync(file, "utf8");
    const movedTo = movedMap.get(file); // undefined when this file stays put
    const baseDir = movedTo ? dirname(movedTo) : dirname(file);
    let changed = false;
    const out = src.replace(specRe, (m, pre, spec, post) => {
      const abs = resolveSpec(file, spec);
      if (!abs) return m;
      const targetMoved = movedMap.has(abs);
      if (!movedTo && !targetMoved) return m; // nothing changes for this file
      const target = targetMoved ? movedMap.get(abs) : abs;
      const targetNoExt = EXTS.reduce(
        (p, e) => (p.endsWith(e) ? p.slice(0, -e.length) : p),
        target,
      );
      let next;
      if (spec.startsWith("@/")) {
        next = `@/${posix(relative(SRC, targetNoExt))}`;
      } else {
        const r = posix(relative(baseDir, targetNoExt));
        next = r.startsWith(".") ? r : `./${r}`;
      }
      if (next === spec) return m;
      changed = true;
      return pre + next + post;
    });
    if (changed) {
      writeFileSync(file, out);
      touched++;
    }
  }
  walk(ROOT);
  return touched;
}

// Snapshot every code file so a failed apply can be rolled back.
function snapshotCode() {
  const snap = new Map();
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      if (EXCLUDE_DIRS.has(name)) continue;
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (EXTS.includes(extname(name)))
        snap.set(full, readFileSync(full, "utf8"));
    }
  };
  if (existsSync(ROOT)) walk(ROOT);
  return snap;
}

const collisions = rows.filter((r) => r.level === "ERROR").length;
const warns = rows.filter((r) => r.level === "WARN").length;
let touched = 0;
let applyError = null;
if (hasFlag("apply") && collisions === 0 && movedMap.size > 0) {
  const snapshot = snapshotCode();
  const done = []; // [from, to] in the order performed
  try {
    touched = rewriteImports();
    // Rename whole folders first so their files land at the new paths.
    for (const [oldDir, newDir] of dirRenames) {
      if (!existsSync(dirname(newDir)))
        mkdirSync(dirname(newDir), { recursive: true });
      renameSync(oldDir, newDir);
      done.push([oldDir, newDir]);
    }
    // Then move individual files into their family subfolders.
    const subs = new Set([...movedMap.values()].map((t) => dirname(t)));
    for (const sub of subs)
      if (!existsSync(sub)) mkdirSync(sub, { recursive: true });
    for (const [from, to] of movedMap) {
      if (existsSync(from)) {
        renameSync(from, to);
        done.push([from, to]);
      }
    }
  } catch (e) {
    // Roll back: reverse the renames, then restore every code file.
    for (let i = done.length - 1; i >= 0; i--) {
      try {
        renameSync(done[i][1], done[i][0]);
      } catch {
        /* best-effort rollback */
      }
    }
    for (const [p, c] of snapshot) {
      try {
        writeFileSync(p, c);
      } catch {
        /* best-effort rollback */
      }
    }
    touched = 0;
    applyError = e;
  }
}

if (applyError) {
  rows.push({
    level: "ERROR",
    location: rel(ROOT),
    rule: "apply",
    message: `apply failed, rolled back: ${applyError.message}`,
    suggestion: "fix the error and re-run",
  });
}

printReport({
  gate: "kelir-gang",
  version: TOOLS_VERSION,
  status: collisions > 0 || applyError ? "FAIL" : "OK",
  counts: {
    error: collisions + (applyError ? 1 : 0),
    warn: warns,
    allow: 0,
    ...(hasFlag("apply") && !applyError ? { fixed: movedMap.size } : {}),
  },
  rows,
  scope: {
    tree: rel(TREE),
    "candidate dirs": new Set(plan.map((p) => p.dir)).size,
    families: plan.length,
    files: movedMap.size,
    "folders renamed": dirRenames.size,
    mode: hasFlag("apply") ? "apply" : "dry-run",
    "imports rewritten": touched,
  },
  emptyText: `(no family has >= ${MIN} files)`,
});
if (collisions > 0 || applyError) process.exit(1);
