# Contributing

> This document is self-contained. Public documentation lives in `kelir-docs/`;
> the kit source lives in `kelir-kit/`, `kelir-components/`, and `kelir-design/`.

## 1. Prerequisites

- Node 20+ and npm.
- Git.
- A clone of this repository.

## 2. Workflow

1. Create a feature branch from `main`.
2. Make the change.
3. Run the required gates.
4. Open a pull request with a summary, impact, and test steps.
5. Wait for review; merge once green.

## 3. Required Gates

```powershell
npx tsc --noEmit
npm run lint
npm run test
npm run build
```

When you touch the kit, also run the kit gates under
`kelir-integration/scripts/tooling/`.

## 4. Code Rules

- Absolute imports with `@/`; kebab-case; no `index.ts`/`index.tsx`; SRP.
- Files under `kelir-kit/`, `kelir-components/`, and `kelir-design/` stay under
  100 lines and are 100% English.
- No barrel files; import directly.
- No `...rest` spread onto DOM elements in kit components.
- Visuals come from tokens only; `!important` is reserved for critical
  declarations in the layer.
- Every component ships a `*.test-d.tsx`, a runtime test, and an `axe` check.

## 5. Changing the Contract

- Adding, removing, or renaming a prop requires its own PR plus a changelog entry.
- The reviewer is the Kelir owner.
- Register new components in `grit/kelir-props.grit`.
- Exceptions only through an issue labelled `kelir-request`.

## 6. Documentation

- Public docs live in `kelir-docs/` and must be in English.
- Public docs must not reference private or internal documents.
- Update the affected docs when behaviour changes.

## 7. Commits and Review

- Keep commit messages short and descriptive.
- Never commit `node_modules`, `.next`, or build artefacts.
- A PR must pass every gate before merge.

## 8. References

- `kelir-docs/` — public documentation.
- `kelir-kit/` — tokens, variants, and types.
- `kelir-components/` — accessible components.
- `kelir-design/` — themes and fonts.
- `kelir-integration/` — tooling and integration scripts.
