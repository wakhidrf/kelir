import { grid } from "./kelir-atmosphere-types";

export const ATMOSPHERE_GROUP_C = {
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
