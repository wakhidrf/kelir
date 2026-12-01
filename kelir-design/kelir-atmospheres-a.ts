import { grid } from "./kelir-atmosphere-types";

export const ATMOSPHERE_GROUP_A = {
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
};
