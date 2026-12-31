// kelir-validate.mjs - AI output validator (kelir-integration).
//
//   node kelir-integration/scripts/tooling/kelir-validate.mjs <file> [--json]
//
// Validates a file against the Kelir contract:
//   - No relative imports (must use @/ alias)
//   - No barrel imports (index.*)
//   - No style={{...}} or className
//   - No raw px values in sx (must use tokens)
//   - No ...rest passthrough
//
// No dependencies. Follows the uniform CLI convention.
import { existsSync, readFileSync } from "node:fs";

const file = process.argv[2];
if (!file || !existsSync(file)) {
  console.error("Usage: kelir-validate.mjs <file> [--json]");
  console.error("  Validates a file against the Kelir contract.");
  process.exit(2);
}

const text = readFileSync(file, "utf8");
const findings = [];

function push(rule, line, msg) {
  findings.push({ rule, line, msg });
}

const lines = text.split(/\r?\n/);

// 1. Relative imports (skip if file is inside kelir kit — kit uses relative imports internally)
const inKit =
  file.includes("kelir-components") ||
  file.includes("kelir-kit") ||
  file.includes("kelir-design");
if (!inKit) {
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/(?:from|import)\s*\(?["'](\.{1,2}\/[^"']+)["']/);
    if (m)
      push(
        "relative-import",
        i + 1,
        `relative import '${m[1]}' — use @/ alias`,
      );
  }
}

// 2. Barrel imports
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/from\s+["']@\/[^"']*\/index["']/);
  if (m)
    push(
      "barrel-import",
      i + 1,
      "barrel import (index) — import concrete file",
    );
}

// 3. style={{ or className=
for (let i = 0; i < lines.length; i++) {
  if (/style=\{\{/.test(lines[i]))
    push("raw-style", i + 1, "style={{...}} — use sx with tokens");
  if (/className=/.test(lines[i]))
    push(
      "raw-classname",
      i + 1,
      "className — not allowed in sealed components",
    );
}

// 4. ...rest passthrough
for (let i = 0; i < lines.length; i++) {
  if (/\.\.\.rest|\.\.\.props|\.\.\.otherProps/.test(lines[i]))
    push("rest-passthrough", i + 1, "...rest passthrough — not allowed");
}

// 5. Raw px in sx (width: 12, height: 32, etc.)
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(
    /(?:width|height|gap|padding|margin|borderRadius)\s*:\s*(\d+)/,
  );
  if (m)
    push(
      "raw-px",
      i + 1,
      `raw px value '${m[1]}' — use semantic token (xs|sm|md|lg|xl)`,
    );
}

console.log(`kelir-validate: ${file}`);
console.log(`  ${findings.length} violation(s) found`);
if (findings.length > 0) {
  for (const f of findings) {
    console.log(`  [${f.rule}] line ${f.line}: ${f.msg}`);
  }
  process.exit(1);
}
console.log("OK — no contract violations");
