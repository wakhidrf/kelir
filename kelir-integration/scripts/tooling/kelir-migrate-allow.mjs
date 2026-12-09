// kelir-migrate-allow.mjs - migrate inline `kelir-allow: <reason>` comments to .kelirrc (issue #204).
//
//   node .../kelir-migrate-allow.mjs [--apply] [--root=<dir>]
//
// Scans src/ for inline kelir-allow comments and generates .kelirrc "allow"
// entries. With --apply, writes .kelirrc (merging with existing). Without --apply, prints a preview.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { ALLOW_RE } from "../kelir-report.mjs";
import { findProjectRoot } from "../shared/kelir-util.mjs";

const argv = process.argv.slice(2);
const APPLY = argv.includes("--apply");
const GATE = argv.includes("--gate")
  ? argv[argv.indexOf("--gate") + 1]
  : (argv.find((a) => a.startsWith("--gate="))?.split("=")[1] ?? null);
const ROOT = findProjectRoot();
const SRC = join(ROOT, "src");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(ts|tsx|js|jsx|mjs|css)$/.test(name)) out.push(full);
  }
  return out;
}

const entries = [];
for (const file of walk(SRC)) {
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!/^\/\/|^\/\*|^\*|^\{\/\*/.test(trimmed)) continue;
    const m = ALLOW_RE.exec(lines[i]);
    if (!m) continue;
    const reason = m[1].replace(/\*\/\s*\}?\s*$/, "").trim();
    if (!reason) continue;
    if (reason.includes("<reason>") || reason.includes("<s>") || reason.startsWith("`") || reason.includes("*/") || reason.includes("yield")) continue;
    entries.push({
      file: relative(ROOT, file).replace(/\\/g, "/"),
      line: i + 1,
      reason,
      ...(GATE ? { gate: GATE } : {}),
    });
  }
}

if (entries.length === 0) {
  console.log("No inline kelir-allow comments found.");
  process.exit(0);
}

console.log(`Found ${entries.length} inline kelir-allow comment(s):`);
for (const e of entries) {
  console.log(`  ${e.file}:${e.line} — ${e.reason}`);
}

if (APPLY) {
  const rcPath = join(ROOT, ".kelirrc");
  let existing = {};
  if (existsSync(rcPath)) {
    try { existing = JSON.parse(readFileSync(rcPath, "utf8")); } catch { existing = {}; }
  }
  if (typeof existing !== "object" || Array.isArray(existing)) existing = {};
  if (GATE) {
    if (typeof existing[GATE] !== "object" || Array.isArray(existing[GATE])) existing[GATE] = {};
    if (!Array.isArray(existing[GATE].allow)) existing[GATE].allow = [];
    const seen = new Set(existing[GATE].allow.map((e) => `${e.file}:${e.line}`));
    for (const e of entries) {
      if (!seen.has(`${e.file}:${e.line}`)) {
        existing[GATE].allow.push(e);
        seen.add(`${e.file}:${e.line}`);
      }
    }
  } else {
    if (!Array.isArray(existing.allow)) existing.allow = [];
    const seen = new Set(existing.allow.map((e) => `${e.file}:${e.line}`));
    for (const e of entries) {
      if (!seen.has(`${e.file}:${e.line}`)) {
        existing.allow.push(e);
        seen.add(`${e.file}:${e.line}`);
      }
    }
  }
  writeFileSync(rcPath, JSON.stringify(existing, null, 2) + "\n");
  console.log(`\nWrote suppressions to ${rcPath}`);
} else {
  console.log("\nRun with --apply to write .kelirrc.");
}