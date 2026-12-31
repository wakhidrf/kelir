// kelir-migration-check.mjs - consumer migration path gate (kelir-integration).
//
//   node kelir-dev/scripts/kelir-migration-check.mjs [--root=<dir>] [--json]
//
// Verifies consumer code does not use old import paths listed in MIGRATION.md.
// Reports any old paths found with suggested new paths.
//
// No dependencies. Follows the uniform CLI convention.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { findProjectRoot } from "../shared/kelir-util.mjs";

const ROOT =
  process.argv.find((a) => a.startsWith("--root="))?.slice(7) ??
  findProjectRoot();
const SRC = join(ROOT, "src");

// Old -> new path mappings from MIGRATION.md.
const MIGRATIONS = [
  {
    old: "@/views/kelir/kelir-styles",
    new: "@/views/kelir/kelir-design/kelir-styles",
  },
  {
    old: "@/views/kelir/kelir-types",
    new: "@/views/kelir/kelir-kit/kit-provider",
  },
  {
    old: '@/views/kelir/kelir-components/button"',
    new: "@/views/kelir/kelir-components/button/button",
  },
  {
    old: "@/views/kelir/kelir-components/alert-dialog",
    new: "@/views/kelir/kelir-components/alert/alert-dialog",
  },
];

if (!existsSync(SRC)) {
  console.error(`kelir-migration-check: cannot find src/ at ${SRC}`);
  process.exit(2);
}

const EXT_RE = /\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") continue;
      out.push(...walk(full));
    } else if (
      EXT_RE.test(entry.name) &&
      !full.includes("kelir-migration-check")
    ) {
      out.push(full);
    }
  }
  return out;
}

const files = walk(SRC);
const findings = [];

for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const mig of MIGRATIONS) {
    if (text.includes(mig.old)) {
      findings.push({ file, old: mig.old, new: mig.new });
    }
  }
}

console.log(
  `kelir-migration-check: ${files.length} files scanned, ${findings.length} old import(s) found`,
);
if (findings.length > 0) {
  for (const f of findings) {
    console.log(`  ${f.file.replace(ROOT + "\\", "")}: ${f.old} -> ${f.new}`);
  }
  process.exit(1);
}
console.log("OK — no old import paths found");
