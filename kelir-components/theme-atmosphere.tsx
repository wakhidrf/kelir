"use client";

import Box from "@mui/material/Box";
import { animate } from "animejs";
import * as React from "react";
import { KELIR_ATMOSPHERES } from "../kelir-design/kelir-atmospheres";
import { prefersReducedMotion } from "../kelir-kit/kit-js-motion";
import { useKelir } from "../kelir-provider";

export function ThemeAtmosphere() {
  const { theme } = useKelir();
  const config = KELIR_ATMOSPHERES[theme];
  const refs = React.useRef<Array<HTMLDivElement | null>>([]);

  React.useEffect(() => {
    if (prefersReducedMotion()) return;
    const targets = refs.current.filter(
      (node): node is HTMLDivElement => node !== null,
    );
    if (targets.length === 0) return;

    const animation = animate(targets, {
      translateX: [
        { from: -24, to: 24 },
        { from: 24, to: -24 },
      ],
      translateY: [
        { from: -12, to: 12 },
        { from: 12, to: -12 },
      ],
      scale: [
        { from: 1, to: 1.08 },
        { from: 1.08, to: 1 },
      ],
      duration: 14000,
      loop: true,
      alternate: true,
      ease: "inOutSine",
    });

    return () => {
      animation.cancel();
    };
  }, [config]);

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
      {config.layers.map((layer, index) => (
        <Box
          key={index}
          ref={(node: HTMLDivElement | null) => {
            refs.current[index] = node;
          }}
          sx={{
            position: "absolute",
            inset: layer.animate ? "-10%" : 0,
            backgroundImage: layer.background,
            backgroundSize: layer.size,
            opacity: layer.opacity,
            filter: layer.blur ? `blur(${layer.blur}px)` : undefined,
            willChange: layer.animate ? "transform, opacity" : undefined,
          }}
        />
      ))}
    </Box>
  );
}