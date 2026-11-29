# Versioning and Upgrade

> This document is self-contained. Public documentation lives in `kelir-docs/`.

## 1. SemVer Rules

| Change                                             | Impact                       |
| -------------------------------------------------- | ---------------------------- |
| Bug fix, documentation                             | Patch                        |
| New component/theme, new optional prop             | Minor                        |
| Remove/rename prop, change union, change default   | Major                        |
| Contract change                                    | Major + changelog + reviewer |

## 2. Policy

- Breaking changes require a changelog and a migration guide.
- Deprecations get a transition period of at least one minor.
- Version numbers follow the scripts/CI, not hand edits.
- The submodule pointer is updated after a kit release.

## 3. Compatibility Matrix

| Component         | Current version |
| ----------------- | --------------- |
| Next.js           | 16.4.6          |
| React / React DOM | 19.3.1          |
| MUI Material      | ^9.6.0          |
| TypeScript        | ^7              |
| Vitest            | ^5.1.2          |
| Playwright        | ^1.65.1         |
| Node              | 20+             |

## 4. Upgrade Flow

1. Read the changelog and the related ADRs.
2. Update the kit dependency/submodule pointer.
3. Run `npx tsc --noEmit`.
4. Run `npm run lint`, `npm run test`, `npm run build`.
5. Fix any drift or status mismatch.
6. Run a visual check on the affected themes.

## 5. Prop Migration

| From                     | To                   | Note                      |
| ------------------------ | -------------------- | ------------------------- |
| `style`/`sx`/`className` | Kit tokens/props     | Required; guard ERROR     |
| Raw values (px/colour)   | Semantic unions      | Look in `kit-*.ts`        |
| `kelir-types`            | `kelir-kit/kit-*.ts` | Direct imports            |
| Barrel                   | Specific file        | No `index`                |
| Client theme             | Cookie theme         | New default; no flash     |

## 6. Releases

- Kit release: tag + changelog (EN/ID).
- Parent release: submodule pointer + docs.
- Never commit build artefacts.

## 7. References

- `kelir-docs/ADR.md` — decisions.
- `kelir-docs/CONTRIBUTING.md` — contribution rules.
- `kelir-kit/` — tokens, variants, and types.