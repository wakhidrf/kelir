"use client";

import Box from "@mui/material/Box";
import { animate } from "animejs";
import * as React from "react";
import {
  KELIR_ATMOSPHERES,
  type AtmosphereConfig,
} from "../kelir-design/kelir-atmospheres";
import { prefersReducedMotion } from "../kelir-kit/kit-js-motion";
import type { Theme } from "../kelir-kit/kit-provider";
import { useKelir } from "../kelir-provider";
import { AtmosphereStack } from "./theme-atmosphere-stack";

const PARALLAX = new Set<Theme>([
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

export function ThemeAtmosphere() {
  const { theme } = useKelir();
  const config = KELIR_ATMOSPHERES[theme];
  const [current, setCurrent] = React.useState(config);
  const [previous, setPrevious] = React.useState<AtmosphereConfig | null>(null);
  const currentRef = React.useRef<HTMLDivElement>(null);
  const previousRef = React.useRef<HTMLDivElement>(null);

  if (current !== config) {
    setPrevious(current);
    setCurrent(config);
  }

  React.useEffect(() => {
    if (prefersReducedMotion()) {
      setPrevious(null);
      return;
    }
    const animations: Array<{ cancel: () => void }> = [];
    if (previousRef.current) {
      animations.push(
        animate(previousRef.current, {
          opacity: [1, 0],
          duration: 450,
          ease: "outQuad",
        }),
      );
    }
    if (currentRef.current) {
      animations.push(
        animate(currentRef.current, {
          opacity: [0, 1],
          duration: 450,
          ease: "outQuad",
        }),
      );
    }
    const timer = window.setTimeout(() => setPrevious(null), 500);
    return () => {
      for (const animation of animations) animation.cancel();
      window.clearTimeout(timer);
    };
  }, [current]);

  return (
    <Box
      aria-hidden
      sx={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      {previous ? (
        <Box ref={previousRef} sx={{ position: "absolute", inset: 0 }}>
          <AtmosphereStack config={previous} parallax={false} />
        </Box>
      ) : null}
      <Box ref={currentRef} sx={{ position: "absolute", inset: 0 }}>
        <AtmosphereStack config={current} parallax={PARALLAX.has(theme)} />
      </Box>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage: DARK.has(theme) ? DARK_OVERLAY : LIGHT_OVERLAY,
        }}
      />
    </Box>
  );
}