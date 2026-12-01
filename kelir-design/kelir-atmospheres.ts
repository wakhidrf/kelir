import type { Theme } from "../kelir-kit/kit-provider";

export interface AtmosphereLayer {
  background: string;
  opacity?: number;
  blur?: number;
  size?: string;
  animate?: boolean;
}

export interface AtmosphereConfig {
  layers: AtmosphereLayer[];
}

const grid = (color: string) =>
  `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`;

export const KELIR_ATMOSPHERES: Record<Theme, AtmosphereConfig> = {
  atlassian: {
    layers: [
      {
        background: grid("rgba(23,43,77,0.05)"),
        size: "32px 32px",
        opacity: 0.6,
      },
      {
        background:
          "radial-gradient(900px 500px at 15% 0%, rgba(24,104,219,0.10), transparent 70%)",
      },
    ],
  },
  "aurora-ui": {
    layers: [
      {
        background:
          "radial-gradient(600px 400px at 20% 20%, rgba(24,104,219,0.35), transparent 70%)",
        blur: 70,
        animate: true,
      },
      {
        background:
          "radial-gradient(500px 400px at 80% 30%, rgba(110,93,198,0.30), transparent 70%)",
        blur: 80,
        animate: true,
      },
      {
        background:
          "radial-gradient(700px 500px at 50% 90%, rgba(29,127,140,0.25), transparent 70%)",
        blur: 90,
        animate: true,
      },
    ],
  },
  neumorphism: {
    layers: [
      {
        background:
          "radial-gradient(600px 400px at 30% 20%, rgba(255,255,255,0.9), transparent 70%)",
      },
      {
        background:
          "radial-gradient(500px 400px at 75% 80%, rgba(44,74,99,0.12), transparent 70%)",
      },
    ],
  },
  glassmorphism: {
    layers: [
      {
        background:
          "radial-gradient(600px 400px at 20% 10%, rgba(0,128,255,0.35), transparent 70%)",
        blur: 40,
      },
      {
        background:
          "radial-gradient(500px 400px at 85% 25%, rgba(139,0,255,0.30), transparent 70%)",
        blur: 50,
      },
      {
        background:
          "radial-gradient(600px 500px at 60% 100%, rgba(255,20,147,0.25), transparent 70%)",
        blur: 60,
      },
    ],
  },
  claymorphism: {
    layers: [
      {
        background:
          "radial-gradient(500px 400px at 25% 20%, rgba(255,154,139,0.35), transparent 70%)",
        blur: 40,
      },
      {
        background:
          "radial-gradient(500px 400px at 80% 70%, rgba(123,184,255,0.30), transparent 70%)",
        blur: 50,
      },
    ],
  },
  "dimensional-layering": {
    layers: [
      {
        background:
          "linear-gradient(135deg, rgba(24,104,219,0.18), transparent 55%)",
      },
      {
        background:
          "linear-gradient(315deg, rgba(110,93,198,0.16), transparent 55%)",
      },
    ],
  },
  "editorial-contemporaneo": {
    layers: [
      {
        background:
          "radial-gradient(800px 500px at 50% 0%, rgba(255,215,0,0.10), transparent 70%)",
      },
      {
        background:
          "repeating-linear-gradient(0deg, rgba(17,17,17,0.03) 0 1px, transparent 1px 4px)",
        opacity: 0.5,
      },
    ],
  },
  "edtech-plataforma": {
    layers: [
      {
        background:
          "radial-gradient(600px 400px at 15% 10%, rgba(255,107,0,0.28), transparent 70%)",
        blur: 30,
      },
      {
        background:
          "radial-gradient(500px 400px at 85% 80%, rgba(110,93,198,0.25), transparent 70%)",
        blur: 40,
      },
    ],
  },
  "flat-educacional": {
    layers: [
      {
        background:
          "radial-gradient(circle at 85% 12%, rgba(255,215,0,0.20), transparent 36%)",
      },
      {
        background:
          "radial-gradient(circle at 10% 88%, rgba(0,123,255,0.12), transparent 42%)",
      },
      {
        background:
          "radial-gradient(circle at 50% 50%, rgba(46,204,64,0.08), transparent 55%)",
      },
    ],
  },
  skeuomorphism: {
    layers: [
      {
        background:
          "radial-gradient(700px 500px at 30% 10%, rgba(255,236,179,0.35), transparent 70%)",
      },
      {
        background:
          "radial-gradient(600px 500px at 80% 90%, rgba(120,72,32,0.18), transparent 70%)",
      },
    ],
  },
  "liquid-glass": {
    layers: [
      {
        background:
          "linear-gradient(120deg, rgba(255,255,255,0.22), transparent 40%)",
      },
      {
        background:
          "radial-gradient(600px 400px at 70% 20%, rgba(24,104,219,0.25), transparent 70%)",
        blur: 40,
      },
    ],
  },
  "spatial-ui": {
    layers: [
      {
        background:
          "radial-gradient(800px 600px at 50% 20%, rgba(10,14,39,0.10), transparent 70%)",
      },
      {
        background:
          "radial-gradient(500px 400px at 80% 80%, rgba(0,128,255,0.20), transparent 70%)",
        blur: 40,
      },
    ],
  },
  "futuristic-glassmorphism": {
    layers: [
      {
        background: grid("rgba(0,255,255,0.08)"),
        size: "48px 48px",
        opacity: 0.7,
      },
      {
        background:
          "radial-gradient(600px 400px at 70% 20%, rgba(255,0,198,0.20), transparent 70%)",
        blur: 40,
      },
    ],
  },
};
