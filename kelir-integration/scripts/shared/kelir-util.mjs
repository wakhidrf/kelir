// kelir-util.mjs - shared, dependency-free helpers for the Kelir gate scripts.
//
// The gates (kelir-alias, kelir-bury, kelir-split, kelir-barrel, kelir-swr,
// kelir-perf, kelir-gang, kelir-guard, kelir-hunt, kelir-plant, kelir-slop) all
// need the same primitives: a project-root resolver, a directory walk, a
// root-relative path formatter, a line lookup, and a couple of tiny TS scanners.
// They live here once (issue #114 follow-up) so a fix lands in one place and the
// docs describe one behaviour instead of eleven.
import {
  existsSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
} from "node:fs";
import { readdir } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

// Directories every gate skips while walking a project tree.
export const EXCLUDE_DIRS = new Set(["node_modules", ".next", ".git"]);

// <root>-relative path with POSIX separators (stable across Win/Linux CI).
export const rel = (root, p) => relative(root, p).split(sep).join("/");

// 1-based line number of the character at `idx` (LF and CRLF count alike).
export const lineAt = (src, idx) => src.slice(0, idx).split("\n").length;

// File contents split into lines, dropping the trailing empty line.
export function readLines(file) {
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  if (lines.length > 0 && lines.at(-1) === "") lines.pop();
  return lines;
}

// Recursively collect files under `root`.
//   exclude  - Set of directory names to skip (default EXCLUDE_DIRS)
//   ext      - RegExp tested against the file name (default: every file)
//   skipDir  - (fullPath, name) => true to skip a directory
//   safe     - swallow unreadable-directory errors (perf's original behaviour)
/**
 * @param {string} root
 * @param {{ exclude?: Set<string>, ext?: RegExp | null,
 *   skipDir?: ((full: string, name: string) => boolean) | null,
 *   safe?: boolean }} [opts]
 */
export function walkSync(
  root,
  { exclude = EXCLUDE_DIRS, ext = null, skipDir = null, safe = false } = {},
) {
  const out = [];
  const seen = new Set();
  const rec = (dir) => {
    // Symlink-cycle guard: never descend into a real directory twice.
    let real;
    try {
      real = realpathSync(dir);
    } catch {
      real = dir;
    }
    if (seen.has(real)) return;
    seen.add(real);
    let names;
    try {
      names = readdirSync(dir);
    } catch (e) {
      if (safe) return;
      throw e;
    }
    for (const name of names) {
      if (exclude.has(name)) continue;
      const full = join(dir, name);
      if (skipDir?.(full, name)) continue;
      const stat = statSync(full);
      if (stat.isDirectory()) rec(full);
      else if (!ext || ext.test(name)) out.push(full);
    }
  };
  rec(root);
  return out;
}

// Async twin of walkSync (for gates that read with fs/promises).
/**
 * @param {string} root
 * @param {{ exclude?: Set<string>, ext?: RegExp | null,
 *   skipDir?: ((full: string, name: string) => boolean) | null }} [opts]
 */
export async function walkAsync(
  root,
  { exclude = EXCLUDE_DIRS, ext = null, skipDir = null } = {},
) {
  const out = [];
  const seen = new Set();
  const rec = async (dir) => {
    let real;
    try {
      real = realpathSync(dir);
    } catch {
      real = dir;
    }
    if (seen.has(real)) return;
    seen.add(real);
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (exclude.has(entry.name)) continue;
      const full = join(dir, entry.name);
      if (skipDir?.(full, entry.name)) continue;
      if (entry.isDirectory()) await rec(full);
      else if (!ext || ext.test(entry.name)) out.push(full);
    }
  };
  await rec(root);
  return out;
}

// Blank out // and /* */ comments (preserving strings) so matches inside comments
// are not reported. Identical twin previously copied into kelir-alias and
// kelir-barrel.
export function blankComments(src) {
  const out = src.split("");
  let i = 0;
  let state = "code";
  while (i < src.length) {
    const c = src[i];
    const two = src.slice(i, i + 2);
    if (state === "code") {
      if (two === "//") {
        out[i] = " ";
        out[i + 1] = " ";
        state = "line";
        i += 2;
        continue;
      }
      if (two === "/*") {
        out[i] = " ";
        out[i + 1] = " ";
        state = "block";
        i += 2;
        continue;
      }
      if (c === "'") state = "sq";
      else if (c === '"') state = "dq";
      else if (c === "`") state = "tpl";
      i++;
      continue;
    }
    if (state === "line") {
      if (c === "\n") state = "code";
      else out[i] = " ";
      i++;
      continue;
    }
    if (state === "block") {
      if (two === "*/") {
        out[i] = " ";
        out[i + 1] = " ";
        state = "code";
        i += 2;
      } else {
        if (c !== "\n") out[i] = " ";
        i++;
      }
      continue;
    }
    if (c === "\\") {
      i += 2;
      continue;
    }
    const quote = state === "sq" ? "'" : state === "dq" ? '"' : "`";
    if (c === quote) state = "code";
    i++;
  }
  return out.join("");
}

// Value that follows `flag` in `argv` (null when absent or last). Replaces the
// per-gate takeValue copies in kelir-swr and kelir-perf.
export function takeValue(argv, flag) {
  const i = argv.indexOf(flag);
  if (i < 0 || i + 1 >= argv.length) return null;
  return argv[i + 1];
}

// Every value that follows `flag` in `argv` (repeatable flag).
export function listValue(argv, flag) {
  const out = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === flag && argv[i + 1]) out.push(argv[i + 1]);
  }
  return out;
}

// Nearest ancestor of `start` that looks like a project root (has package.json
// or a src/ dir), or `start` itself. One ROOT strategy for every gate.
export function findProjectRoot(
  start = dirname(fileURLToPath(import.meta.url)),
) {
  let dir = start;
  for (;;) {
    if (existsSync(join(dir, "package.json")) || existsSync(join(dir, "src")))
      return dir;
    const up = dirname(dir);
    if (up === dir) return start;
    dir = up;
  }
}
