import { css } from "../../kelir-kit/kit-create-css";
import type { Theme } from "../../kelir-kit/kit-provider";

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

const DARK_OVERLAY = `linear-gradient(to bottom, ${css.overlay.darkTop}, transparent 28%, transparent 72%, ${css.overlay.darkBottom})`;
const LIGHT_OVERLAY = `linear-gradient(to bottom, ${css.overlay.lightTop}, transparent 28%, transparent 72%, ${css.overlay.lightBottom})`;

export function atmosphereOverlay(theme: Theme) {
  return DARK.has(theme) ? DARK_OVERLAY : LIGHT_OVERLAY;
}
