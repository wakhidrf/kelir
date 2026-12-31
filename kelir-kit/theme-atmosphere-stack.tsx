"use client";

import Box from "@mui/material/Box";
import * as React from "react";
import type { AtmosphereConfig } from "../kelir-design/kelir-atmospheres";
import { css } from "./kit-create-css";
import { useReducedTransparency } from "./kit-reduced-motion";
import { useIdleLayers, useParallax } from "./theme-atmosphere-motion";

interface AtmosphereStackProps {
  config: AtmosphereConfig;
  parallax: boolean;
  signature: string;
  liquid: boolean;
}

export function AtmosphereStack({
  config,
  parallax,
  signature,
  liquid,
}: AtmosphereStackProps) {
  const reducedTransparency = useReducedTransparency();
  const layerRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const parallaxRef = React.useRef<HTMLDivElement>(null);

  useIdleLayers(layerRefs, config);
  useParallax(parallaxRef, parallax);

  return (
    <Box
      ref={parallaxRef}
      sx={{ position: "absolute", inset: 0 }}
      suppressHydrationWarning
    >
      {config.layers
        .map((layer, index) => ({ id: `layer-${index}`, layer, index }))
        .map(({ id, layer, index }) => (
          <Box
            key={id}
            ref={(node: HTMLDivElement | null) => {
              layerRefs.current[index] = node;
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
      {liquid ? (
        <Box
          data-kelir-liquid-highlight
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: `linear-gradient(120deg, ${css.overlay.liquidHighlight}, transparent 32%)`,
          }}
        />
      ) : null}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage: signature,
          opacity: reducedTransparency ? 0.55 : 1,
        }}
        suppressHydrationWarning
      />
    </Box>
  );
}
