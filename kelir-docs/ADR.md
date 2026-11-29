# ADR — Architecture Decision Records

> This document is self-contained. Each ADR records context, decision, rejected
> alternatives, and consequences.

## ADR-001 — The contract is code

- **Status:** Accepted.
- **Context:** A props contract written in a separate document goes stale.
- **Decision:** The contract is the `XxxProps` interface in `kelir-kit/kit-*.ts`.
- **Alternatives:** manual contract doc (rejected: stale); snapshot (rejected: hides mismatch).
- **Consequences:** drift can verify both directions; contract changes follow the types.

## ADR-002 — No `style`/`sx`/`className`

- **Status:** Accepted.
- **Context:** Consumers setting visuals cause divergence that cannot be guaranteed.
- **Decision:** Visuals come from kit tokens only; `style`, `sx`, `className`, `slotProps`, and consumer CSS are forbidden.
- **Alternatives:** prop blacklist (rejected: leaks); official escape hatch (rejected: weakens guarantees).
- **Consequences:** high consistency; migration needed for old consumers; the guard enforces it.

## ADR-003 — Cookie theme by default

- **Status:** Accepted.
- **Context:** Client mode shows the theme after hydration and risks a flash.
- **Decision:** `cookie` mode is the default; the server reads the cookie and renders `data-kelir-theme`. `client` mode remains for static hosts.
- **Alternatives:** always client (rejected: flash); always cookie (rejected: unsuitable for static).
- **Consequences:** no flash on server-rendered pages; dynamic routes; client mode documented.

## ADR-004 — Submodule for the kit

- **Status:** Accepted.
- **Context:** The kit has its own release cycle and repository.
- **Decision:** `src/views/kelir` is the `wakhidrf/kelir` submodule.
- **Alternatives:** full monorepo (rejected: coupled releases); separate npm package (deferred).
- **Consequences:** kit changes go through branch + PR; the parent updates the submodule pointer.

## ADR-005 — No barrels

- **Status:** Accepted.
- **Context:** Barrels hide import origins and cause conflicts.
- **Decision:** Import directly from the specific file; barrels are removed.
- **Alternatives:** barrel (rejected); per-folder index (rejected).
- **Consequences:** explicit imports; find-and-replace during consolidation; no `index.ts`.

## ADR-006 — Role tokens and control metrics

- **Status:** Accepted.
- **Context:** Radius, shadow, and height differ between components.
- **Decision:** Role tokens (`button`/`card`/`surface`/`prominent`) plus `getControlMetrics(size)` as the source of height/padding/font.
- **Alternatives:** literal values per component (rejected); full theme per component (rejected).
- **Consequences:** same-size controls share height; token changes propagate consistently.

## ADR-007 — `sealed` status from facts

- **Status:** Accepted.
- **Context:** Manual `sealed` claims are easily inaccurate.
- **Decision:** Status is derived by a script from types, test-d, vitest, and the guard; the status file is generated output.
- **Alternatives:** manual status (rejected); status by name (rejected: hides submodules).
- **Consequences:** `--check` fails when stale; the claim is trustworthy.

## ADR-008 — Static idle

- **Status:** Accepted.
- **Context:** Decorative looping animation competes with interaction.
- **Decision:** The page is still when idle; motion comes only from user actions.
- **Alternatives:** subtle loop (rejected); no motion (rejected).
- **Consequences:** calm page; hover/entry still give feedback; reduced motion respected.

## References

- `kelir-docs/VERSIONING.md` — versioning and migration.
- `kelir-docs/CONTRIBUTING.md` — contribution rules.
- `kelir-kit/` — tokens, variants, and types.