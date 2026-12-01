import { createCss } from "../../kelir-kit/kit-create-css";
import { minimalMotion } from "../../kelir-kit/kit-motion-tokens";
import { rounded, typography } from "./atlassian-scale";

export { rounded, typography };

// Atlassian Design System: clarity, consistency, and purposeful density.
// Brand colors from atlassian.design (Blue 700 #1868DB, Blue 800 #0055CC,
// Neutral 800 #172B4D, Neutral 100 #F7F8F9, Red 700 #CA3521).
export const variants = {
  primary: "#1868DB", // Blue 700
  secondary: "#0055CC", // Blue 800
  tertiary: "#6E5DC6", // Purple 700 (discovery)
  neutral: "#FFFFFF", // Neutral 0
  textPrimary: "#172B4D", // Neutral 800
  textSecondary: "#44546F", // Neutral 600
  onPrimary: "#FFFFFF",
  onSecondary: "#FFFFFF",
  onDestructive: "#FFFFFF",
  destructive: "#CA3521", // Red 700
  background: "#FFFFFF",
  baseBackground: "#FFFFFF",
  surface: "#F7F8F9", // Neutral 100
  borderLight: "#DCDFE4", // Neutral 200
  borderMedium: "#C1C7D0",
  borderStrong: "#8F98A6",
  dividerDark: "rgba(23, 43, 77, 0.08)",
  trackDark: "rgba(23, 43, 77, 0.12)",
  shadowDark: "rgba(23, 43, 77, 0.12)",
  shadowLight: "rgba(255, 255, 255, 0.9)",
} as const;

export type VariantName = keyof typeof variants;

// Atlassian depth: a single hairline shadow, no bevels or double lighting.
export const shadows = {
  card: "0 1px 2px rgba(23, 43, 77, 0.12)",
  convex: `0 1px 2px ${variants.shadowDark}`,
  concave: "inset 0 1px 2px rgba(23, 43, 77, 0.12)",
} as const;

export const css = createCss(variants, shadows, rounded, minimalMotion);

export const tokens = {
  version: "alpha",
  name: "Atlassian Design System",
  description:
    "Clarity, consistency, and purposeful density for enterprise UI.",
  colors: {
    primary: variants.primary,
    secondary: variants.secondary,
    tertiary: variants.tertiary,
    neutral: variants.neutral,
    background: variants.background,
    baseBackground: variants.baseBackground,
    surface: variants.surface,
    textPrimary: variants.textPrimary,
    textSecondary: variants.textSecondary,
    onPrimary: variants.onPrimary,
    onSecondary: variants.onSecondary,
    onDestructive: variants.onDestructive,
    destructive: variants.destructive,
    borderLight: variants.borderLight,
    borderMedium: variants.borderMedium,
    borderStrong: variants.borderStrong,
    divider: variants.dividerDark,
    track: variants.trackDark,
    shadowDark: variants.shadowDark,
    shadowLight: variants.shadowLight,
  },
  typography,
  rounded,
  shadows: {
    flat: "none",
    convex: shadows.convex,
    concave: shadows.concave,
    card: shadows.card,
  },
  components: {
    buttonPrimary: {
      backgroundColor: variants.primary,
      color: variants.onPrimary,
      rounded: rounded.sm,
      padding: "12px",
    },
  },
} as const;
