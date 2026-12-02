import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CONFIG_REASON, loadConfig, suppressedBy } from "../kelir-config.mjs";
import { printReport } from "../kelir-report.mjs";
import { TOOLS_VERSION } from "../kelir-version.mjs";

const ROOT = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "..",
  "..",
  "..",
  "..",
);
const SRC = join(ROOT, "src");
const APP = join(SRC, "app");
const KELIR = join(SRC, "views", "kelir");
const DESIGN = join(KELIR, "kelir-design");
const COMPONENTS = join(KELIR, "kelir-components");
const STRICT = process.argv.includes("--strict");
// Per-project .kelirrc: WARN rules this project suppresses (reported as ALLOW).
const config = loadConfig();
if (config.error) {
  console.error(`kelir-plant: ${config.error}`);
  process.exit(2);
}
for (const note of config.invalid) console.warn(`kelir: ${note}`);
const THEMES = [
  "atlassian",
  "aurora-ui",
  "claymorphism",
  "dimensional-layering",
  "editorial-contemporaneo",
  "edtech-plataforma",
  "flat-educacional",
  "futuristic-glassmorphism",
  "glassmorphism",
  "liquid-glass",
  "neumorphism",
  "skeuomorphism",
  "spatial-ui",
];

const rows = [];
const add = (level, location, rule, message, suggestion) => {
  if (level === "WARN" && suppressedBy(config, "kelir-plant", rule)) {
    rows.push({
      level: "ALLOW",
      location,
      rule,
      message,
      suggestion: CONFIG_REASON,
    });
    return;
  }
  rows.push({ level, location, rule, message, suggestion });
};

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      if (entry !== "node_modules") walk(path, out);
    } else if (/\.(tsx?|jsx?|mjs)$/.test(entry)) out.push(path);
  }
  return out;
}

const files = walk(SRC).filter((path) => !path.startsWith(KELIR));
const appFiles = files.filter((path) => path.startsWith(APP));
const kitFiles = walk(KELIR);
const componentFiles = walk(COMPONENTS);
const source = (path) => readFileSync(path, "utf8");
const some = (list, pattern) => list.some((path) => pattern.test(source(path)));
const read = (path) => (existsSync(path) ? source(path) : "");

if (!existsSync(KELIR)) {
  add(
    "ERROR",
    "src/views/kelir",
    "kit-missing",
    "Kelir is not installed at src/views/kelir.",
    "Install the kit submodule at src/views/kelir.",
  );
}

const provider = some(files, /<KelirProvider\b/);
if (!provider) {
  add(
    "ERROR",
    "src/app",
    "provider-missing",
    "KelirProvider is not mounted.",
    "Wrap the app in KelirProvider from @/views/kelir/kelir-provider.",
  );
}

const themed = some(
  files,
  /data-kelir-theme|clientThemeScript|themeMode\s*=\s*["']client["']/,
);
if (!themed) {
  add(
    "ERROR",
    "src/app",
    "theme-attr-missing",
    "No server theme attribute or client theme mode was found.",
    'Render data-kelir-theme on <html> or set themeMode="client".',
  );
}

const atmosphere = some(files, /<ThemeAtmosphere\b/);
if (!atmosphere) {
  add(
    "ERROR",
    "src/app",
    "atmosphere-missing",
    "ThemeAtmosphere is not mounted; the latest themed canvas is absent.",
    "Render <ThemeAtmosphere /> inside KelirProvider.",
  );
}

const motion = some(files, /<ThemeMotion\b/);
if (!motion) {
  add(
    "ERROR",
    "src/app",
    "motion-missing",
    "ThemeMotion is not mounted; theme motion delegation is absent.",
    "Render <ThemeMotion /> inside KelirProvider.",
  );
}

const switcher = some(files, /<KelirSwitcher\b/);
if (!switcher) {
  add(
    "WARN",
    "src/app",
    "switcher-missing",
    "Single-theme mode: no KelirSwitcher was found.",
    "Render <KelirSwitcher /> in the app header for multi-theme switching.",
  );
}

const brand = some(files, /brandFont|brandColors/);
if (!brand) {
  add(
    "WARN",
    "src/app",
    "brand-missing",
    "No brandFont or brandColors was provided.",
    "Pass brandFont and brandColors to KelirProvider.",
  );
}

const pageFrame = some(files, /<PageFrame\b/);
if (!pageFrame) {
  add(
    "WARN",
    "src/app",
    "page-frame-missing",
    "PageFrame is not used; the page shell is not the latest kit layout.",
    "Render pages with PageFrame from @/views/kelir/kelir-components/page-frame.",
  );
}

const componentImports = files.filter((path) =>
  /from\s+["']@\/views\/kelir\/kelir-components\//.test(source(path)),
);
if (componentImports.length === 0) {
  add(
    "WARN",
    "src",
    "adoption-missing",
    "No consumer file imports a Kelir component.",
    "Use kit components instead of raw HTML/MUI.",
  );
}

const providerCount = files.filter((path) =>
  /<KelirProvider\b/.test(source(path)),
).length;
if (providerCount > 1) {
  add(
    "WARN",
    "src/app",
    "provider-duplicate",
    `${providerCount} KelirProvider mounts were found.`,
    "Keep a single provider at the app root.",
  );
}

const atmosphereBeforeProvider = appFiles.some((path) => {
  const text = source(path);
  const providerAt = text.indexOf("<KelirProvider");
  const atmosphereAt = text.indexOf("<ThemeAtmosphere");
  return providerAt >= 0 && atmosphereAt >= 0 && atmosphereAt < providerAt;
});
if (atmosphereBeforeProvider) {
  add(
    "WARN",
    "src/app",
    "atmosphere-order",
    "ThemeAtmosphere appears before KelirProvider.",
    "Move ThemeAtmosphere inside KelirProvider.",
  );
}

const themeDir = join(DESIGN, "themes");
const themeFiles = existsSync(themeDir)
  ? readdirSync(themeDir).filter(
      (name) => name.endsWith(".ts") && !name.includes("-scale"),
    )
  : [];
if (themeFiles.length === 0) {
  add(
    "ERROR",
    "kelir-design/themes",
    "material-missing",
    "No theme material files were found.",
    "Install the 13 theme token files under kelir-design/themes.",
  );
} else if (themeFiles.length < THEMES.length) {
  add(
    "WARN",
    "kelir-design/themes",
    "material-partial",
    `Only ${themeFiles.length}/${THEMES.length} theme material files were found.`,
    "Install the complete theme set.",
  );
}

// kelir-allow: JSON.parse is a language construct, not copy
const packageJson = existsSync(join(ROOT, "package.json"))
  ? JSON.parse(read(join(ROOT, "package.json")))
  : {};
const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
if (!deps.animejs) {
  add(
    "ERROR",
    "package.json",
    "anime-missing",
    "animejs is not declared as a dependency.",
    "Install animejs@4.x.",
  );
}
const animeImports = kitFiles.filter((path) =>
  /from\s+["']animejs["']/.test(source(path)),
);
if (animeImports.length === 0) {
  add(
    "ERROR",
    "kelir-kit",
    "anime-unused",
    "No kit module imports animejs.",
    "Use animejs for component and theme motion.",
  );
}

const atmosphereText = read(join(DESIGN, "kelir-atmospheres.ts"));
const signatureText = read(join(DESIGN, "kelir-atmosphere-signatures.ts"));
const profileText = read(join(DESIGN, "kelir-motion-profiles.ts"));
const missingUnique = THEMES.filter(
  (theme) =>
    !atmosphereText.includes(`${theme}:`) &&
    !atmosphereText.includes(`"${theme}":`) &&
    !signatureText.includes(`${theme}:`) &&
    !signatureText.includes(`"${theme}":`) &&
    !profileText.includes(`${theme}:`) &&
    !profileText.includes(`"${theme}":`),
);
if (missingUnique.length > 0) {
  add(
    "ERROR",
    "kelir-design",
    "unique-theme-missing",
    `No atmosphere/signature/motion profile for: ${missingUnique.join(", ")}.`,
    "Add a unique atmosphere, signature, and motion profile for every theme.",
  );
}

const motionHooks = componentFiles.filter((path) =>
  /use(?:Kelir|Feedback|Focus|Stagger)Motion|usePresence|animateFlip/.test(
    source(path),
  ),
);
if (motionHooks.length === 0) {
  add(
    "WARN",
    "kelir-components",
    "component-motion-missing",
    "No component uses the anime.js motion hooks.",
    "Apply useFeedbackMotion/useKelirMotion/useStaggerMotion to interactive components.",
  );
}

const counts = {
  error: rows.filter((row) => row.level === "ERROR").length,
  warn: rows.filter((row) => row.level === "WARN").length,
  allow: rows.filter((row) => row.level === "ALLOW").length,
};
const status = counts.error > 0 ? "FAIL" : "OK";

printReport({
  gate: "kelir-plant",
  version: TOOLS_VERSION,
  status,
  counts,
  rows,
  scope: {
    "consumer files": files.length,
    "app files": appFiles.length,
    "kit component imports": componentImports.length,
    "provider mounts": providerCount,
    "theme mode": switcher ? "multi" : "single",
    "theme materials": `${themeFiles.length}/${THEMES.length}`,
    "anime imports": animeImports.length,
    "motion components": motionHooks.length,
  },
  json: process.argv.includes("--json"),
  emptyText: "(installation looks complete)",
});

if (counts.error > 0 || (STRICT && counts.warn > 0)) process.exit(1);
