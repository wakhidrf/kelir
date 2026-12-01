# Motion

Kelir motion is CSS-first where possible and orchestrated with anime.js. All motion is theme-aware, reduced-motion aware, and disabled for users who ask for less motion.

## Layers

- **Global fallback** — `ThemeMotion` delegates pointer interactions to MUI-like selectors and animates overlays, toasts, menus, and accordion icons.
- **Component-owned** — clean components use `useKelirMotion` plus `useFeedbackMotion`, `useFocusMotion`, `useChangeMotion`, `useStaggerMotion`, `usePresence`, and `animateFlip`.
- **Atmosphere** — each theme has a static atmosphere; only aurora loops while idle. Theme changes crossfade, and pointer parallax is user-driven.

## Rules

- Use MUI `sx`/theme for layout and visuals. Do not add raw `style={{...}}`.
- Use anime.js for JS motion. Do not add a second animation library.
- Respect `prefers-reduced-motion` and `prefers-reduced-transparency`.
- Mark a component root with `data-kelir-no-motion` when it owns its motion, so the global delegate skips it.
- Clean up animations, listeners, and observers on unmount.
- Keep files under 100 lines and import directly; no barrels.

## Extension points

- Add a theme profile in `kelir-design/kelir-motion-profiles.ts`.
- Add a role token in `kelir-design/kelir-motion-tokens.ts`.
- Add a component hook in `kelir-kit/kit-use-motion-*.ts`.
- Add a contract test in `kelir-dev/test/theme-motion*.test.tsx`.

## Legacy

Components that still contain raw style objects use the global fallback until their style migration. The CSS gate tracks the remaining count in `kelir-dev/test/css-style-baseline.json` and fails when the count grows.
