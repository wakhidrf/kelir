// kelir-context.mjs - compact AI context generator (kelir-integration).
//
//   node kelir-integration/scripts/tooling/kelir-context.mjs [--root=<dir>] [--out=<file>]
//
// Generates a compact single-file API reference from CONTRACT.md so AI coding
// assistants can read one file (~5K tokens) instead of 88 component files.
// Output: kelir-docs/ai-context.json (or --out path).
//
// No dependencies. Follows the uniform CLI convention.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { readdirSync } from "node:fs";

const ROOT = process.argv.find((a) => a.startsWith("--root="))?.slice(7) ?? process.cwd();
const OUT = process.argv.find((a) => a.startsWith("--out="))?.slice(6) ?? join(ROOT, "src", "views", "kelir", "kelir-docs", "ai-context.json");
const CONTRACT = join(ROOT, "kelir-dev", "test", "CONTRACT.md");

if (!existsSync(CONTRACT)) {
  console.error(`kelir-context: cannot find CONTRACT.md at ${CONTRACT}`);
  process.exit(2);
}

const text = readFileSync(CONTRACT, "utf8");
const re = /^\| (\d+[a-z]?) +\| +([A-Za-z-]+) +\| +(.+?)\s*\|?\s*$/gm;
const components = [];
let m;
while ((m = re.exec(text)) !== null) {
  const name = m[2].trim();
  const props = m[3].trim().replace(/`/g, "");
  if (name === "KelirProvider") continue; // skip provider
  components.push({ name, props });
}

const context = {
  version: "v7",
  generated: new Date().toISOString().slice(0, 10),
  componentCount: components.length,
  components: components.map((c) => ({ n: c.name, p: c.props })),
  rules: [
    "Whitelist props only — no style/className/...rest.",
    "Values are semantic tokens (xs|sm|md|lg|xl), never raw px.",
    "Import concrete file: @/views/kelir/kelir-components/<name>/<name>.",
    "No barrel imports (no index.ts).",
    "Motion: transform/opacity only, honour prefers-reduced-motion.",
  ],
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(context, null, 2));
console.log(`kelir-context: ${components.length} components -> ${OUT}`);
console.log(`  Size: ${Math.round(JSON.stringify(context).length / 1024)} KB`);