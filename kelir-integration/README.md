# kelir-integration

Dependency-free Node ESM tooling that ships with the Kelir kit. It is the
quality gate for this repository and for any consumer that vendors the kit at
`src/views/kelir`.

Everything here is plain `.mjs` with no third-party imports, so it runs on a
bare Node install.

## Layout

```
kelir-integration/
  scripts/
    kelir-all.mjs      runner: runs gates in order, prints one summary
    kelir-report.mjs   shared table reporter + `kelir-allow` parser
    kelir-config.mjs   `.kelirrc` loader (warn / skip)
    kelir-version.mjs  single TOOLS_VERSION
    shared/
      kelir-util.mjs   shared walk / rel / lineAt / arg helpers
    ui/                UI contract gates   (profile ui)
    tooling/           non-UI + hygiene     (profile extra)
  tools/
    sync-antislop.mjs      vendored mirror sync (the only writer of antislop/)
    build-antislop-index.mjs  derives antislop/index.json from the mirror
  antislop/            vendored upstream mirror (do not edit by hand)
```

## Runner

```
node src/views/kelir/kelir-integration/scripts/kelir-all.mjs \
  [--profile=ui|extra|all] [--only=<gate>]... [--list] [--strict] [--warn-only] [--fix] [--scope=]
```

- `ui` - kelir-plant, kelir-guard, kelir-hunt, kelir-slop (`npm run kelir`).
- `extra` - kelir-alias, kelir-bury, kelir-split, kelir-barrel, kelir-swr,
  kelir-perf, kelir-gang (`npm run kelir:extra`).
- `all` - every gate (default).

The runner always adds `--strict` so the summary agrees with each report, runs
every selected gate (no short-circuit), then exits 1 if any failed. Extra
arguments are forwarded to each gate; for the kelir-gang codemod `--fix` is
translated to `--apply` and `--ignore` to `--skip`.

## Gates

| gate         | profile    | checks                       |
| ------------ | ---------- | ---------------------------- |
| kelir-plant  | ui, all    | installation                 |
| kelir-guard  | ui, all    | patent contract              |
| kelir-hunt   | ui, all    | adoption outside the kit     |
| kelir-slop   | ui, all    | anti-slop rules              |
| kelir-alias  | extra, all | absolute imports (`@/`)      |
| kelir-bury   | extra, all | dead files / exports / logic |
| kelir-split  | extra, all | file length (<= 100 lines)   |
| kelir-barrel | extra, all | barrel files                 |
| kelir-swr    | extra, all | SWR misuse                   |
| kelir-perf   | extra, all | Next.js performance          |
| kelir-gang   | extra, all | file grouping (codemod)      |

## Quality profile & one-command check

`quality` is a profile of the same runner (client-app checks only — `kelir-swr`
data/caching + loading UX, `kelir-perf` render/network):

```
node src/views/kelir/kelir-integration/scripts/kelir-all.mjs --profile=quality \
  [--strict] [--warn-only] [--json] [--root <dir>] [--ignore <s>]...
```

`npm run kelir:quality` wraps it. For one aggregated CI exit across UI + quality

- hygiene, use `npm run kelir:check` (= `kelir` + `kelir:quality` + `kelir:extra`).
  `--warn-only` drops `--strict` so WARN findings do not fail the run (ERRORs still
  do). Infra/server metrics are out of scope: these gates measure client/app code only.

## Shared flags

| flag           | gates                                       | meaning                                                              |
| -------------- | ------------------------------------------- | -------------------------------------------------------------------- |
| `--strict`     | all (auto-added by the runner)              | WARN findings also fail (exit 1)                                     |
| `--warn-only`  | all (runner)                                | drop `--strict`; WARN findings do not fail the run (ERRORs still do) |
| `--ignore <s>` | alias, bury, split, barrel, swr, perf, gang | skip paths containing `<s>` (repeatable)                             |
| `--root <dir>` | alias, bury, split, barrel, swr, perf, gang | project root (default: nearest with `src/`)                          |
| `--json`       | all                                         | machine-readable output                                              |
| `--fix`        | guard, bury                                 | apply fixes (bury: dead exports + dead files)                        |
| `--apply`      | gang                                        | perform moves + import rewrites                                      |

Exit codes: `0` clean, `1` findings (errors always; warnings under `--strict`),
`2` bad usage / IO error.

## `.kelirrc`

A project opts out of WARN rules that are its legitimate style, and skips paths
per gate:

```json
{
  "kelir-guard": { "warn": ["style"] },
  "kelir-gang": { "skip": ["kelir-docs"] }
}
```

Suppressed findings are reported as `ALLOW` (never silent) with reason
`.kelirrc`. ERROR rules cannot be suppressed. `--no-config` disables the file.

## `kelir-allow`

A line carrying `kelir-allow: <reason>` (or up to 2 lines above the finding,
first 3 lines for split/barrel) downgrades a finding to `ALLOW`. A reason is
required; `ALLOW` never fails `--strict`.

## Gradual adoption

New consumer? Run `npm run kelir:check` for the full picture, or start with
`--warn-only` (WARN findings do not fail the build; ERRORs still do) and tighten
later. Suppress a rule a project legitimately breaks via `.kelirrc` `warn`, or a
single line via `kelir-allow: <reason>` — both surface as `ALLOW`, never silent.

## Antislop mirror

`antislop/**` is a pinned mirror of `miqdadbadjuber/anti-slop` (MIT). It is
vendored so the gate runs offline and byte-deterministically; never edit it by
hand — `tools/sync-antislop.mjs` is the only writer.

- Pin: edit `PIN.ref` (a release tag, never a branch), then re-run the sync.
- `node .../tools/sync-antislop.mjs` refreshes the mirror (needs network; set
  `GITHUB_TOKEN` if rate-limited).
- `node .../tools/sync-antislop.mjs --check` verifies the mirror against
  `upstream.lock.json` offline (CI).
- `antislop/index.json` is derived by `tools/build-antislop-index.mjs`; the
  slop gate reads it fail-closed (every matcher rule must exist there).
  `build-antislop-index.mjs --check` runs in `npm run kelir-dev` so a stale
  index fails CI offline.

## Versioning

`kelir-version.mjs` holds the single `TOOLS_VERSION`. Bump MINOR for a rule
change that adds errors or a consumer-facing feature; PATCH for message /
allow-only changes. Any gate prints the version it runs.
