"use client";

import Box from "@mui/material/Box";
import * as React from "react";
import type { AtmosphereConfig } from "../kelir-design/kelir-atmospheres";
import { useIdleLayers, useParallax } from "./theme-atmosphere-motion";

interface AtmosphereStackProps {
  config: AtmosphereConfig;
  parallax: boolean;
  signature: string;
}

export function AtmosphereStack({
  config,
  parallax,
  signature,
}: AtmosphereStackProps) {
  const layerRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const parallaxRef = React.useRef<HTMLDivElement>(null);

  useIdleLayers(layerRefs, config);
  useParallax(parallaxRef, parallax);

  return (
    <Box ref={parallaxRef} sx={{ position: "absolute", inset: 0 }}>
      {config.layers.map((layer, index) => (
        <Box
          key={index}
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
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage: signature,
        }}
      />
    </Box>
  );
}