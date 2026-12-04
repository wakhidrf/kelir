<!-- kelir-doc: migration -->
# Migrating to Kelir v7

Kelir v7 is a hard breaking restructure. Root files moved into `kelir-design/`,
`kelir-kit/`, and `kelir-components/<name>/`, and the tooling moved into
`kelir-integration/scripts/{ui,tooling}/`. There are no barrel files, so every
import must name the concrete file. This guide maps the old import paths to the
new ones and lists the API changes that break compilation.

## Import path map

| Old import                                    | New import                                                         |
| --------------------------------------------- | ------------------------------------------------------------------ |
| `@/views/kelir/kelir-styles`                  | `@/views/kelir/kelir-design/kelir-styles`                          |
| `@/views/kelir/kelir-types` (type `Theme`)    | `@/views/kelir/kelir-kit/kit-provider`                             |
| `@/views/kelir/kelir-components/button`       | `@/views/kelir/kelir-components/button/button`                     |
| `@/views/kelir/kelir-components/alert-dialog` | `@/views/kelir/kelir-components/alert/alert-dialog`                |
| `@/views/kelir/scripts/kelir-*.mjs`           | `@/views/kelir/kelir-integration/scripts/{ui,tooling}/kelir-*.mjs` |

General rule: each component now lives in its own folder with the concrete file
inside (for example `button/button`, `stack/stack`). Import that file directly;
barrels are not provided.

## API changes

- **Alert** — the `severity` prop is now `tone` and takes the shared `KitStatus`
  union (`info | success | warning | error`).
- **Size** — `size` is now the closed `KitSize` union
  (`xs | sm | md | lg | xl | 2xl | 3xl`). The old `size="large"` / `"small"`
  values no longer compile; use `lg` / `sm`.
- **Select** — `onChange` is now event-free: `(value: string | null) => void`
  (it used to receive the DOM event). `NativeSelect` keeps `(value: string) => void`.

## Recommended upgrade order

1. Update the import specifiers using the table above (a codemod such as
   `kelir-gang` can rewrite specifiers mechanically).
2. Replace `Alert` `severity` with `tone`.
3. Replace any `size="large"` / `"small"` with `lg` / `sm`.
4. Change `Select` `onChange` handlers to accept the value directly.
5. Run `npm run kelir` and `npm run kelir:extra` to confirm the contract gates pass.

## Codemods (dry-run → apply)

Two tooling codemods rewrite imports for you. Both are **dry-run by default**
(they only print a plan and exit non-zero when work is pending); add `--apply`
to write changes. `--apply` is transactional: a mid-run failure rolls every
edit back, so the tree is left exactly as it was.

```bash
# 1. See what would change (no writes)
node src/views/kelir/kelir-integration/scripts/tooling/kelir-alias.mjs
node src/views/kelir/kelir-integration/scripts/tooling/kelir-barrel.mjs

# 2. Apply when the plan looks right
node src/views/kelir/kelir-integration/scripts/tooling/kelir-alias.mjs --apply
node src/views/kelir/kelir-integration/scripts/tooling/kelir-barrel.mjs --apply
```

- **`kelir-alias --apply`** rewrites every relative import (`./`, `../`) under
  `src/` to the `@/` alias. The kit at `src/views/kelir` is exempt (it uses
  relative imports internally by design).
- **`kelir-barrel --apply`** deletes barrel files (`index.*` and pure
  re-export files) and rewrites importers to the concrete file each symbol came
  from. It is conservative: a barrel that uses `export *`, a default export, or
  a namespace import is left in place and reported for a manual fix.

Re-run the gates (`npm run kelir:extra`) after applying to confirm a clean tree.
