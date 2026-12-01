import type { Theme } from "../kelir-kit/kit-provider";

export type SignatureKind = "fade" | "rise" | "scale" | "blur" | "slide";

export type MotionProfile = [
  hoverScale: number,
  pressScale: number,
  lift: number,
  duration: number,
  ease: string,
  signature: SignatureKind,
];

export const KELIR_MOTION_PROFILES: Record<Theme, MotionProfile> = {
  atlassian: [1, 0.99, 0, 180, "outQuad", "fade"],
  "aurora-ui": [1.02, 0.98, 2, 480, "outExpo", "rise"],
  neumorphism: [1.01, 0.97, 1, 250, "outQuad", "scale"],
  glassmorphism: [1.02, 0.98, 2, 280, "outQuad", "blur"],
  claymorphism: [1.03, 0.95, 3, 320, "outBack", "scale"],
  "dimensional-layering": [1.02, 0.98, 4, 320, "outQuad", "slide"],
  "editorial-contemporaneo": [1.01, 0.99, 1, 220, "outQuad", "fade"],
  "edtech-plataforma": [1.03, 0.96, 3, 300, "outBack", "rise"],
  "flat-educacional": [1.02, 0.98, 2, 200, "outQuad", "slide"],
  skeuomorphism: [1.02, 0.96, 2, 300, "outQuad", "scale"],
  "liquid-glass": [1.02, 0.98, 2, 480, "outExpo", "blur"],
  "spatial-ui": [1.03, 0.97, 5, 540, "outExpo", "rise"],
  "futuristic-glassmorphism": [1.03, 0.97, 3, 540, "outExpo", "blur"],
};
