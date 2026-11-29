import type { Theme } from "../kelir-kit/kit-provider";

export const PARALLAX = new Set<Theme>([
  "aurora-ui",
  "liquid-glass",
  "spatial-ui",
  "futuristic-glassmorphism",
]);

const DARK = new Set<Theme>([
  "aurora-ui",
  "glassmorphism",
  "liquid-glass",
  "spatial-ui",
  "futuristic-glassmorphism",
]);

const DARK_OVERLAY =
  "linear-gradient(to bottom, rgba(0,0,0,0.18), transparent 28%, transparent 72%, rgba(0,0,0,0.24))";
const LIGHT_OVERLAY =
  "linear-gradient(to bottom, rgba(255,255,255,0.20), transparent 28%, transparent 72%, rgba(0,0,0,0.06))";

export function atmosphereOverlay(theme: Theme) {
  return DARK.has(theme) ? DARK_OVERLAY : LIGHT_OVERLAY;
}