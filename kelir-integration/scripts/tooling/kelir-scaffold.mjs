// kelir-scaffold.mjs - sealed component skeleton generator (kelir-integration).
//
//   node kelir-integration/scripts/tooling/kelir-scaffold.mjs <Name> [--out=<dir>]
//
// Generates a sealed component skeleton (folder + file) following kit conventions:
//   - MUI basis (MuiBox)
//   - css tokens (no raw values)
//   - Props from kit-* (consumer adds to kit-*.ts)
//   - No style/className/...rest
//
// Output: <out>/<kebab>/<kebab>.tsx (default: src/views/kelir/kelir-components)
//
// No dependencies. Follows the uniform CLI convention.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const name = process.argv[2];
if (!name || !/^[A-Z][A-Za-z0-9]*$/.test(name)) {
  console.error("Usage: kelir-scaffold.mjs <ComponentName> [--out=<dir>]");
  console.error("  ComponentName must be PascalCase (e.g. MyWidget).");
  process.exit(2);
}

const outDir =
  process.argv.find((a) => a.startsWith("--out="))?.slice(6) ??
  "src/views/kelir/kelir-components";
const kebab = name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
const folder = join(outDir, kebab);
const file = join(folder, `${kebab}.tsx`);

if (existsSync(file)) {
  console.error(`kelir-scaffold: ${file} already exists. Aborting.`);
  process.exit(1);
}

mkdirSync(folder, { recursive: true });

const template = `import MuiBox from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import type { ${name}Props } from "../../kelir-kit/kit-data-display-content";

// Sealed component (P1c STYLE.md): MUI basis, kit tokens only.
// Props defined in kit-data-display-content.ts (or appropriate kit-*.ts).
// No style/className/event passthrough — outside contract = violation.
export function ${name}({
  children,
  id,
  "aria-label": ariaLabel,
}: ${name}Props) {
  return (
    <MuiBox
      component="span"
      id={id}
      aria-label={ariaLabel}
      sx={{
        fontFamily: "inherit",
        color: css.colors.textPrimary,
      }}
    >
      {children}
    </MuiBox>
  );
}
`;

writeFileSync(file, template);
console.log(`kelir-scaffold: created ${file}`);
console.log(`  Next: add ${name}Props to the appropriate kit-*.ts file.`);
console.log(`  Next: add entry to CONTRACT.md §5 and run npm run kelir:drift.`);
