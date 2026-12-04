"use client";

import MuiBox from "@mui/material/Box";
import { css } from "../kelir-kit/kit-create-css";
import type { ContentProps } from "../kelir-kit/kit-layout-shell";

// The only sealed app-shell scroll area (P1b STYLE.md): fills the remaining
// space + internal vertical scroll + responsive padding from tokens (roomy on
// desktop >= 900px, tight on mobile; `compact?` forces tight, default `false`).
// The background is translucent (color-mix) so the fixed ThemeAtmosphere layer
// (z-index -1) shows through instead of being covered by an opaque surface.
// SSR-safe: padding is pure CSS (responsive `sx`), so server and first client
// render agree - no useMediaQuery, no hydration mismatch. No ...rest to the DOM
// and no style passthrough.
export function Content({
  children,
  compact = false,
  id,
  "aria-label": ariaLabel,
}: ContentProps) {
  return (
    <MuiBox
      id={id}
      aria-label={ariaLabel}
      sx={{
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        overflowY: "auto",
        padding: compact
          ? css.layout.space.sm
          : { xs: css.layout.space.sm, md: css.layout.space.lg },
        backgroundColor: `color-mix(in srgb, ${css.colors.background} 80%, transparent)`,
      }}
    >
      {children}
    </MuiBox>
  );
}
