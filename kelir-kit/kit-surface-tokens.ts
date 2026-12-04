import { css } from "./kit-create-css";

// Shared surface/text aliases + the hero-collapse media query. These were
// copy-pasted verbatim across ~11 component files; re-exported here so the
// recipe lives in one place (values are identical to the previous local consts).
export const convexShadow = css.shadows.convex;
export const neumorphicBg = css.colors.surface;
export const surfaceBlur = css.motion.blur.backdrop;
export const textPrimary = css.colors.textPrimary;
export const textSecondary = css.colors.textSecondary;
export const MD_QUERY = `@media (min-width: ${css.layout.breakpoints.heroCollapse})`;
