// kelir-report.mjs - shared console table reporter for the Kelir gates.
//
// Uniform output across every gate (kelir-plant, kelir-guard, kelir-hunt,
// kelir-slop, kelir-alias, kelir-bury, kelir-split, kelir-barrel, kelir-swr,
// kelir-perf, kelir-gang) so every run reads the same way (issue #114). Each
// gate builds normalized rows:
//   { level, location, rule, message, suggestion }
// and calls printReport with its counts + scope metrics.


import { loadConfig, allowByConfig } from "./kelir-config.mjs";
const ESC = String.fromCharCode(27);
const ANSI = new RegExp(`${ESC}\\[[0-9;]*m`, "g");
export const RESET = "\x1b[0m";
export const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";

const plain = (s) => String(s).replace(ANSI, "");
const pad = (s, w) => s + " ".repeat(Math.max(0, w - plain(s).length));
const oneLine = (s) => String(s).replace(/\s+/g, " ").trim();

function renderTable(columns, rows, emptyText) {
  const widths = columns.map((c) =>
    Math.max(
      plain(c.label).length,
      ...rows.map((r) => plain(String(r[c.key] ?? "")).length),
    ),
  );
  const divider = widths.map((w) => "-".repeat(w)).join("-+-");
  console.log(columns.map((c, i) => pad(c.label, widths[i])).join(" | "));
  console.log(DIM + divider + RESET);
  if (rows.length === 0) {
    console.log(DIM + (emptyText ?? "(none)") + RESET);
    return;
  }
  for (const row of rows) {
    console.log(
      columns
        .map((c, i) => pad(oneLine(row[c.key] ?? ""), widths[i]))
        .join(" | "),
    );
  }
}

const LEVEL_COLOR = { ERROR: RED, WARN: YELLOW, ALLOW: CYAN };

// kelir-allow: <reason> — the generic per-line/per-file exception shared by
// every gate (kelir-plant, kelir-guard, kelir-hunt, kelir-slop, kelir-alias,
// kelir-bury, kelir-split, kelir-barrel, kelir-swr, kelir-perf, kelir-gang).
// The parser lives here (issue #118) so every gate reads the marker the same
// way instead of re-implementing it with a subtly different regex. It is
// line-ending agnostic: `core.autocrlf=true` (Windows) checks files out with
// CRLF, and the old `split("\n")` + `$` combination silently dropped the
// reason because the trailing `\r` was eaten by `\s*` and `$` then matched at
// end of input with an empty capture.
export const ALLOW_RE = /kelir-allow:\s*([^\r\n]*)/;

// Reason on a single line, or null when the marker is absent/empty. A trailing
// comment terminator is stripped so `/* kelir-allow: why */` and the JSX form
// `{/* kelir-allow: why */}` both yield "why" on LF and CRLF checkouts.
export function matchAllowReason(line) {
  const m = ALLOW_RE.exec(line ?? "");
  if (!m) return { found: false, reason: "" };
  return { found: true, reason: m[1].replace(/\*\/\s*\}?\s*$/, "").trim() };
}

export function parseAllowReason(line) {
  const { reason } = matchAllowReason(line);
  return reason || null;
}

// Reason on `line` or up to `radius` lines above it (1-based line numbers).
export function allowReasonNear(lines, line, radius = 2, ctx = {}) {
  // Inline kelir-allow (backward compat, takes precedence).
  for (let i = line; i >= Math.max(1, line - radius); i--) {
    const reason = parseAllowReason(lines[i - 1]);
    if (reason) return reason;
  }
  // .kelirrc suppression (centralized config).
  if (ctx.root && ctx.file) {
    const config = loadConfig({ root: ctx.root });
    const reason = allowByConfig(config, ctx.relPath ?? ctx.file, line);
    if (reason) return reason;
  }
  return null;
}
export function printReport({
  gate,
  version,
  status,
  counts,
  rows,
  columns,
  scope,
  emptyText,
  json,
}) {
  if (json) {
    console.log(
      JSON.stringify({ gate, version, status, counts, rows, scope }, null, 2),
    );
    return;
  }
  console.log(`${BOLD}${gate} v${version}${RESET}`);
  console.log("");

  // FIXED only appears when a gate actually rewrote something (--fix), so the
  // header stays identical for every other run.
  renderTable(
    [
      { key: "gate", label: "GATE" },
      { key: "status", label: "STATUS" },
      { key: "errors", label: "ERRORS" },
      { key: "warnings", label: "WARNINGS" },
      { key: "allowed", label: "ALLOWED" },
      ...(counts.fixed ? [{ key: "fixed", label: "FIXED" }] : []),
    ],
    [
      {
        gate,
        status:
          status === "OK" ? `${GREEN}OK${RESET}` : RED + String(status) + RESET,
        errors: counts.error ?? 0,
        warnings: counts.warn ?? 0,
        allowed: counts.allow ?? 0,
        fixed: counts.fixed ?? 0,
      },
    ],
  );

  console.log("");
  console.log(`${BOLD}FINDINGS${RESET}`);
  renderTable(
    columns ?? [
      { key: "level", label: "LEVEL" },
      { key: "location", label: "LOCATION" },
      { key: "rule", label: "RULE" },
      { key: "message", label: "MESSAGE" },
      { key: "suggestion", label: "SUGGESTION" },
    ],
    rows.map((row) => {
      const color = LEVEL_COLOR[row.level];
      return color ? { ...row, level: color + row.level + RESET } : row;
    }),
    emptyText ?? "(none)",
  );

  if (scope && Object.keys(scope).length > 0) {
    console.log("");
    console.log(`${BOLD}SCOPE${RESET}`);
    renderTable(
      [
        { key: "label", label: "METRIC" },
        { key: "value", label: "VALUE" },
      ],
      Object.entries(scope).map(([label, value]) => ({ label, value })),
    );
  }
}
