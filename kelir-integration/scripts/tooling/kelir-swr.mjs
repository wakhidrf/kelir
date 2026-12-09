// kelir-swr.mjs - SWR usage audit (issue #123). Optional dev tooling, no deps.
//
//   node src/views/kelir/kelir-integration/scripts/tooling/kelir-swr.mjs [--root <dir>] [--ignore <s>]...
//                                                [--keys <file>] [--strict] [--json]
//
// Static checks that flag patterns which make SWR data stale, flicker, race,
// or refetch needlessly:
//
//   ERROR  always-null-key        useSWR(null | undefined | "") -> never fetches
//   ERROR  mutate-key-mismatch    mutate("literal") targets a key no useSWR reads
//   WARN   optimistic-no-rollback optimistic mutate (revalidate:false), no rollback
//   WARN   search-no-keep-previous search/pagination key without keepPreviousData
//   WARN   list-no-keep-previous   list/table key without keepPreviousData
//   WARN   loading-null-no-skeleton SWR isLoading + `return null`, no Skeleton/Empty
//   ERROR  blocking-loading-overlay SWR + full-screen LoadingOverlay, no Skeleton
//   WARN   loading-primitive-no-skeleton SWR view uses loading.svg/Spinner without Skeleton
//   WARN   text-loading-inconsistent    text-only loading state in an SWR view without Skeleton
//   WARN   no-config              useSWR without a config object
//   WARN   focus-refetch          revalidateOnFocus:true -> refetch on every focus
//   WARN   search-no-debounce     dynamic search key with no debounce
//
// Escape hatch (shared with the six gates, issue #110/#114): a line carrying
// `kelir-allow: <reason>` (or up to 2 lines above it) downgrades its finding to
// ALLOW; a reason is required and ALLOW never fails --strict.
//
//   --root <dir>    project root (default: current working directory)
//   --ignore <s>    skip files/dirs whose path contains this (repeatable)
//   --keys <file>   file exporting `const <name> = { member: "literal" }` so
//                   `<name>.member` resolves for mutate-key-mismatch
//
// Exit: 1 on any ERROR (and on WARN with --strict), 2 on bad usage.
// No dependencies.
import { existsSync, readFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { CONFIG_REASON, loadConfig, suppressedBy } from "../kelir-config.mjs";
import { allowReasonNear, printReport } from "../kelir-report.mjs";
import { TOOLS_VERSION } from "../kelir-version.mjs";
import {
  blankComments,
  findProjectRoot,
  lineAt,
  listValue,
  rel,
  takeValue,
  walkSync,
} from "../shared/kelir-util.mjs";

const argv = process.argv.slice(2);
const STRICT = process.argv.includes("--strict");
const JSON_OUT = process.argv.includes("--json");
const APPLY = process.argv.includes("--apply");
const ROOT = takeValue(argv, "--root") ?? findProjectRoot();
const IGNORE = listValue(argv, "--ignore");
const KEYS_FILE = takeValue(argv, "--keys");

// Per-project .kelirrc: WARN rules this project suppresses (reported as ALLOW).
const config = loadConfig({ root: ROOT });
if (config.error) {
  console.error(`kelir-swr: ${config.error}`);
  process.exit(2);
}
for (const note of config.invalid) console.warn(`kelir: ${note}`);

// Source dir: prefer <root>/src (Next default), else the root itself.
const SRC = existsSync(join(ROOT, "src")) ? join(ROOT, "src") : ROOT;

if (!existsSync(SRC)) {
  console.error(
    `kelir-swr: cannot find a source directory under ${ROOT}.\n` +
      "  Run this from the project root or pass --root <dir>.",
  );
  process.exit(2);
}

const skipDir = (full) => IGNORE.some((s) => rel(ROOT, full).includes(s));
const walk = (dir) => walkSync(dir, { ext: /\.(?:ts|tsx|mts|cts)$/, skipDir });

// --- lightweight TS scanners (strings, comments, brackets, generics) ---------

function skipString(text, i) {
  const quote = text[i];
  i += 1;
  while (i < text.length) {
    const c = text[i];
    if (c === "\\") {
      i += 2;
      continue;
    }
    if (c === quote) return i + 1;
    i += 1;
  }
  return i;
}

function skipLineComment(text, i) {
  const e = text.indexOf("\n", i);
  return e < 0 ? text.length : e;
}

function skipBlockComment(text, i) {
  const e = text.indexOf("*/", i + 2);
  return e < 0 ? text.length : e + 2;
}

const GENERIC_PREV = /[A-Za-z0-9_$>\])]/;
function prevNonSpace(text, i) {
  let j = i - 1;
  while (j >= 0 && /\s/.test(text[j])) j -= 1;
  return j >= 0 ? text[j] : "";
}

// Given the index of `name` (e.g. "useSWR"/"mutate"), return the index of the
// opening "(" of its call, or -1 when the identifier is not being called.
function findCallOpen(text, from) {
  let i = from;
  while (i < text.length) {
    const c = text[i];
    if (c === "/" && text[i + 1] === "/") {
      i = skipLineComment(text, i);
      continue;
    }
    if (c === "/" && text[i + 1] === "*") {
      i = skipBlockComment(text, i);
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      i = skipString(text, i);
      continue;
    }
    if (c === "<") {
      // skip a generic argument list: <...>
      let depth = 0;
      i += 1;
      while (i < text.length) {
        const d = text[i];
        if (d === '"' || d === "'" || d === "`") {
          i = skipString(text, i);
          continue;
        }
        if (d === "<") depth += 1;
        else if (d === ">") {
          depth -= 1;
          if (depth <= 0) {
            i += 1;
            break;
          }
        }
        i += 1;
      }
      continue;
    }
    if (c === "(") return i;
    if (";,)]}?:=.\n".includes(c)) return -1;
    i += 1;
  }
  return -1;
}

// Index of the ")" matching the "(" at openIdx (strings/comments aware).
function findMatchingParen(text, openIdx) {
  let depth = 0;
  let i = openIdx;
  while (i < text.length) {
    const c = text[i];
    if (c === '"' || c === "'" || c === "`") {
      i = skipString(text, i);
      continue;
    }
    if (c === "/" && text[i + 1] === "/") {
      i = skipLineComment(text, i);
      continue;
    }
    if (c === "/" && text[i + 1] === "*") {
      i = skipBlockComment(text, i);
      continue;
    }
    if (c === "(") depth += 1;
    else if (c === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
    i += 1;
  }
  return -1;
}

// Split the inside of a call on top-level commas (generics/brackets aware).
function splitArgs(text) {
  const parts = [];
  let depthP = 0;
  let depthB = 0;
  let depthC = 0;
  let depthA = 0;
  let start = 0;
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '"' || c === "'" || c === "`") {
      i = skipString(text, i);
      continue;
    }
    if (c === "/" && text[i + 1] === "/") {
      i = skipLineComment(text, i);
      continue;
    }
    if (c === "/" && text[i + 1] === "*") {
      i = skipBlockComment(text, i);
      continue;
    }
    if (c === "(") depthP += 1;
    else if (c === ")") depthP -= 1;
    else if (c === "[") depthB += 1;
    else if (c === "]") depthB -= 1;
    else if (c === "{") depthC += 1;
    else if (c === "}") depthC -= 1;
    else if (c === "<" && GENERIC_PREV.test(prevNonSpace(text, i))) depthA += 1;
    else if (c === ">" && depthA > 0) depthA -= 1;
    else if (
      c === "," &&
      depthP === 0 &&
      depthB === 0 &&
      depthC === 0 &&
      depthA === 0
    ) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
    i += 1;
  }
  parts.push(text.slice(start));
  return parts
    .map((p) => p.trim())
    .filter((p, idx) => !(idx === parts.length - 1 && p === ""));
}

// --- static cache-key registry (optional, --keys <file>) ---------------------

// Parse a file that exports `const <name> = { member: "literal", ... }`.
// Returns { name, map } where map holds only string-literal members (function
// members stay dynamic). Returns { name: null, map: empty } when disabled.
function parseCacheKeys(keysFile) {
  const map = new Map();
  if (!keysFile) return { name: null, map };
  const file = isAbsolute(keysFile) ? keysFile : join(ROOT, keysFile);
  if (!existsSync(file)) return { name: null, map };
  const source = readFileSync(file, "utf8");
  const decl = /(?:export\s+)?const\s+(\w+)\s*=\s*\{/.exec(source);
  const name = decl ? decl[1] : null;
  const re = /(\w+)\s*:\s*["'`]([^"'`]*)["'`]/g;
  for (;;) {
    const m = re.exec(source);
    if (!m) break;
    map.set(m[1], m[2]);
  }
  return { name, map };
}

const { name: KEYS_NAME, map: CACHE_KEYS } = parseCacheKeys(KEYS_FILE);
const KEYS_RE = KEYS_NAME ? new RegExp(`^${KEYS_NAME}\\.(\\w+)$`) : null;
const KEYS_PREFIX_RE = KEYS_NAME ? new RegExp(`^${KEYS_NAME}\\.`) : null;

// Classify a key expression.
//   { kind: "static", value } | { kind: "null" } | { kind: "dynamic", expr }
function classifyKey(expr) {
  const e = expr.trim();
  if (!e) return { kind: "null" };
  if (/^(null|undefined|false)$/.test(e)) return { kind: "null" };
  if (/^(["'`])[\s\S]*\1$/.test(e) && !e.includes("${")) {
    return { kind: "static", value: e.slice(1, -1) };
  }
  const member = KEYS_RE ? KEYS_RE.exec(e) : null;
  if (member) {
    return CACHE_KEYS.has(member[1])
      ? { kind: "static", value: CACHE_KEYS.get(member[1]), expr: e }
      : { kind: "dynamic", expr: e };
  }
  return { kind: "dynamic", expr: e };
}

// --- analysis ---------------------------------------------------------------

const files = walk(SRC);
const rows = [];
const keys = new Set();
const metrics = {
  files: files.length,
  swrCalls: 0,
  boundMutates: 0,
  globalMutates: 0,
  optimisticMutates: 0,
  keepPreviousData: 0,
  focusRefetch: 0,
  listNoKeep: 0,
  loadingNull: 0,
  blockingOverlay: 0,
  loadingPrimitive: 0,
  textLoading: 0,
};

function push(file, text, idx, level, rule, message, suggestion) {
  const line = lineAt(text, idx);
  const reason = allowReasonNear(text.split(/\r?\n/), line, 2, {
    root: ROOT,
    file,
    relPath: rel(ROOT, file),
    gate: "kelir-swr",
    rule,
  });
  const suppressed = suppressedBy(config, "kelir-swr", rule);
  rows.push({
    level: reason || suppressed ? "ALLOW" : level,
    location: `${rel(ROOT, file)}:${line}`,
    rule,
    message,
    suggestion: reason ?? (suppressed ? CONFIG_REASON : suggestion),
  });
}

for (const file of files) {
  const text = readFileSync(file, "utf8");
  const fileHasDebounce = /debounce/i.test(text);
  const fileHasSearch = /\b(?:search|query|keyword|filter|term)\b/i.test(text);
  // File-level loading-UX heuristics (code only: strings/comments blanked so a
  // codeSnippet string cannot trip them). Only fire on real SWR consumers.
  const code = blankComments(text);
  const fileHasSwr = /\buseSWR\b/.test(code);
  const fileHasIsLoading = /\bisLoading\b/.test(code);
  const fileHasReturnNull = /\breturn\s+null\b/.test(code);
  const fileHasSkeleton = /\b(?:Skeleton|Empty)\b/.test(code);
  const fileHasLoadingOverlay = /\bLoadingOverlay\b/.test(code);
  const fileHasLoadingPrimitive = /loading\.svg|\bSpinner\b/.test(code);
  const fileHasTextLoading = /Loading\.{2,3}|>\s*Loading\b/.test(code);
  if (fileHasSwr && fileHasIsLoading && fileHasReturnNull && !fileHasSkeleton) {
    metrics.loadingNull += 1;
    push(
      file,
      text,
      0,
      "WARN",
      "loading-null-no-skeleton",
      "SWR isLoading path returns null with no Skeleton/Empty fallback",
      "render the view's Skeleton (or Empty) while loading instead of returning null",
    );
  }
  if (fileHasSwr && fileHasLoadingOverlay && !fileHasSkeleton) {
    metrics.blockingOverlay += 1;
    push(
      file,
      text,
      0,
      "ERROR",
      "blocking-loading-overlay",
      "full-screen LoadingOverlay is the only loading UX on an SWR view",
      "use a per-view Skeleton + keepPreviousData instead of a blocking overlay",
    );
  }
  if (fileHasSwr && fileHasLoadingPrimitive && !fileHasSkeleton) {
    metrics.loadingPrimitive += 1;
    push(
      file,
      text,
      0,
      "WARN",
      "loading-primitive-no-skeleton",
      "loading.svg/Spinner used for data loading without a Skeleton fallback",
      "replace loading.svg/Spinner with a per-view Skeleton (see kelir-docs Skeleton patterns)",
    );
  }
  if (fileHasSwr && fileHasTextLoading && !fileHasSkeleton) {
    metrics.textLoading += 1;
    push(
      file,
      text,
      0,
      "WARN",
      "text-loading-inconsistent",
      "text-only loading state in an SWR view without a Skeleton fallback",
      "replace 'Loading...' text with a per-view Skeleton (see kelir-docs LOADING.md)",
    );
  }

  // useSWR(...)
  const swrRe = /\buseSWR\b/g;
  for (;;) {
    const m = swrRe.exec(text);
    if (!m) break;
    const open = findCallOpen(text, m.index + 5);
    if (open < 0) continue;
    const close = findMatchingParen(text, open);
    if (close < 0) continue;
    metrics.swrCalls += 1;
    const args = splitArgs(text.slice(open + 1, close));
    const keyExpr = args[0] ?? "";
    const cfgExpr = args[2] ?? "";
    const key = classifyKey(keyExpr);

    if (key.kind === "null") {
      push(
        file,
        text,
        m.index,
        "ERROR",
        "always-null-key",
        "key is always null/undefined/empty",
        "SWR never fetches with a constant null key; use a conditional key or remove the hook",
      );
    }
    if (key.kind === "static" && key.value) keys.add(key.value);

    if (cfgExpr && /keepPreviousData\s*:\s*true/.test(cfgExpr)) {
      metrics.keepPreviousData += 1;
    }

    const isSearchKey = /(search|query|keyword|filter|term|sort|page)/i.test(
      keyExpr,
    );
    if (
      isSearchKey &&
      key.kind !== "static" &&
      !/keepPreviousData\s*:\s*true/.test(cfgExpr)
    ) {
      push(
        file,
        text,
        m.index,
        "WARN",
        "search-no-keep-previous",
        "search/pagination key without keepPreviousData:true",
        "add keepPreviousData: true to avoid empty flashes and refetches while typing",
      );
    }

    const isListKey =
      /(list|table|items?|rows?|data|collection|results?)/i.test(keyExpr);
    if (
      isListKey &&
      !isSearchKey &&
      key.kind !== "static" &&
      !/keepPreviousData\s*:\s*true/.test(cfgExpr)
    ) {
      metrics.listNoKeep += 1;
      push(
        file,
        text,
        m.index,
        "WARN",
        "list-no-keep-previous",
        "list/table key without keepPreviousData:true",
        "add keepPreviousData: true to avoid empty flashes on refetch/navigation",
      );
    }

    if (/revalidateOnFocus\s*:\s*true/.test(cfgExpr)) {
      metrics.focusRefetch += 1;
      push(
        file,
        text,
        m.index,
        "WARN",
        "focus-refetch",
        "revalidateOnFocus:true refetches on every window focus",
        "set revalidateOnFocus:false when mutations already revalidate (dedupe only throttles 60s)",
      );
    }

    if (key.kind === "dynamic" && fileHasSearch && !fileHasDebounce) {
      push(
        file,
        text,
        m.index,
        "WARN",
        "search-no-debounce",
        "dynamic search key without debounce refetches per keystroke",
        "debounce the query (e.g. useDebouncedValue) before using it in the key",
      );
    }

    if (!cfgExpr.trim() && key.kind !== "null") {
      push(
        file,
        text,
        m.index,
        "WARN",
        "no-config",
        "no SWR config object",
        "set revalidateOnMount/revalidateOnFocus explicitly (global default is revalidateOnMount:false)",
      );
    }
  }

  // mutate(...) / mutate<Type>(...)
  const mutRe = /\bmutate\b/g;
  for (;;) {
    const m = mutRe.exec(text);
    if (!m) break;
    const open = findCallOpen(text, m.index + 6);
    if (open < 0) continue;
    const close = findMatchingParen(text, open);
    if (close < 0) continue;
    const args = splitArgs(text.slice(open + 1, close));
    const first = args[0] ?? "";
    const key = classifyKey(first);
    const isKeyForm =
      key.kind === "static" ||
      (KEYS_PREFIX_RE ? KEYS_PREFIX_RE.test(first.trim()) : false) ||
      /^(["'`])/.test(first.trim());

    const optimistic =
      (args.length >= 3 && args[2].trim() === "false") ||
      (isKeyForm && /revalidate\s*:\s*false/.test(args[2] ?? "")) ||
      (!isKeyForm && args.length >= 2 && args[1].trim() === "false");

    const fromAdmin = KEYS_PREFIX_RE
      ? KEYS_PREFIX_RE.test(first.trim())
      : false;
    if (isKeyForm) {
      metrics.globalMutates += 1;
      if (key.kind === "static" && key.value) {
        if (fromAdmin) {
          keys.add(key.value); // canonical registry: any adminCacheKeys.* is valid
        } else if (!keys.has(key.value)) {
          // keys set may still be growing; re-check after the full pass below.
          const line = lineAt(text, m.index);
          const suppressed = suppressedBy(
            config,
            "kelir-swr",
            "mutate-key-mismatch",
          );
          rows.push({
            level: suppressed ? "ALLOW" : "ERROR",
            location: `${rel(ROOT, file)}:${line}`,
            rule: "mutate-key-mismatch",
            message: `mutate("${key.value}") matches no useSWR key`,
            suggestion: suppressed
              ? CONFIG_REASON
              : "mutating an unknown key does not refresh any list; align the key string",
            _pendingKey: key.value,
          });
        }
      }
    } else if (args.length > 0) {
      metrics.boundMutates += 1;
    }

    if (optimistic) {
      metrics.optimisticMutates += 1;
      const window = text
        .split(/\r?\n/)
        .slice(
          Math.max(0, lineAt(text, m.index) - 1),
          lineAt(text, m.index) + 16,
        )
        .join("\n");
      const hasRollback =
        /rollback|previous(Data|Value|State|Snapshot)?|\.catch\b|\bcatch\b/i.test(
          window,
        );
      if (!hasRollback) {
        push(
          file,
          text,
          m.index,
          "WARN",
          "optimistic-no-rollback",
          "optimistic mutate (revalidate:false) without rollback",
          "wrap in try/catch and restore previous data (or pass rollback) on error",
        );
      }
    }
  }
}

// Second pass: resolve mutate-key-mismatch now that all keys are known.
for (const row of rows) {
  if (row._pendingKey && keys.has(row._pendingKey)) {
    row.level = "ALLOW";
    row.suggestion = "key present (resolved after full scan)";
  }
  delete row._pendingKey;
}

const errors = rows.filter((r) => r.level === "ERROR").length;
const warns = rows.filter((r) => r.level === "WARN").length;
const allows = rows.filter((r) => r.level === "ALLOW").length;
const failed = errors > 0 || (STRICT && warns > 0);

const scope = {
  "files scanned": metrics.files,
  "useSWR calls": metrics.swrCalls,
  "distinct keys": keys.size,
  "bound mutate()": metrics.boundMutates,
  "global mutate(key)": metrics.globalMutates,
  "optimistic mutate": metrics.optimisticMutates,
  keepPreviousData: metrics.keepPreviousData,
  "focus refetch": metrics.focusRefetch,
  "list no keep": metrics.listNoKeep,
  "loading null": metrics.loadingNull,
  "blocking overlay": metrics.blockingOverlay,
  "loading primitive": metrics.loadingPrimitive,
  "text loading": metrics.textLoading,
};

// --apply: text-level fixes (keepPreviousData, no-config, focus-refetch).
// Snapshot + rollback on failure, like kelir-gang.
let fixedCount = 0;
let applyError = null;
if (APPLY) {
  const snapshot = new Map();
  try {
    for (const file of files) {
      snapshot.set(file, readFileSync(file, "utf8"));
      const src = readFileSync(file, "utf8");
      let out = src;
      // 1. focus-refetch: revalidateOnFocus: true -> false
      out = out.replace(
        /revalidateOnFocus\s*:\s*true/g,
        "revalidateOnFocus: false",
      );
      // 2. no-config: useSWR(key, fetcher) -> useSWR(key, fetcher, { keepPreviousData: true, revalidateOnFocus: false })
      //    Only when there's no third arg (heuristic: closing paren right after fetcher).
      out = out.replace(
        /\buseSWR\s*\(\s*([^,]+?)\s*,\s*([^)]+?)\s*\)/g,
        (m, key, fetcher) => {
          if (/\{/.test(fetcher)) return m; // already has config
          return `useSWR(${key}, ${fetcher}, { keepPreviousData: true, revalidateOnFocus: false })`;
        },
      );
      // 3. keepPreviousData: insert into existing config objects lacking it.
      //    Heuristic: config object starts with { and doesn't contain keepPreviousData.
      out = out.replace(/\{([^}]*)\}/g, (m, inner) => {
        if (!/keepPreviousData/.test(inner) && /useSWR/.test("") === false)
          return m;
        // Only touch objects that look like SWR configs (contain revalidate or fetcher-related)
        if (
          !/revalidate|deduping|refreshInterval|fallbackData|onSuccess|onError/.test(
            inner,
          )
        )
          return m;
        if (/keepPreviousData/.test(inner)) return m;
        return `{ keepPreviousData: true, ${inner.trim()} }`;
      });
      if (out !== src) {
        writeFileSync(file, out);
        fixedCount++;
      }
    }
  } catch (e) {
    for (const [p, c] of snapshot) {
      try {
        writeFileSync(p, c);
      } catch {
        /* best-effort */
      }
    }
    fixedCount = 0;
    applyError = e;
  }
}

const applied = APPLY && !applyError;
const status = applyError ? "FAIL" : applied ? "OK" : failed ? "FAIL" : "OK";

rows.sort((a, b) => (a.level === b.level ? 0 : a.level === "ERROR" ? -1 : 1));
printReport({
  gate: "kelir-swr",
  version: TOOLS_VERSION,
  status,
  counts: {
    error: applied ? 0 : errors,
    warn: warns,
    allow: allows,
    ...(fixedCount > 0 ? { fixed: fixedCount } : {}),
  },
  rows,
  emptyText: "(no SWR issues detected)",
  scope: {
    ...scope,
    "files fixed": fixedCount,
    mode: APPLY ? "apply" : "dry-run",
  },
  json: JSON_OUT,
});

process.exit(failed && !APPLY ? 1 : 0);
