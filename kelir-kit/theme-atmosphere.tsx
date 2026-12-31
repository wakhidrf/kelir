"use client";

import Box from "@mui/material/Box";
import { KELIR_ATMOSPHERE_SIGNATURES } from "../kelir-design/kelir-atmosphere-signatures";
import { KELIR_ATMOSPHERES } from "../kelir-design/kelir-atmospheres";
import { useKelir } from "../kelir-provider";
import { useAtmosphereCrossfade } from "./theme-atmosphere-crossfade";
import { atmosphereOverlay, PARALLAX } from "./theme-atmosphere-overlay";
import { AtmosphereStack } from "./theme-atmosphere-stack";

export function ThemeAtmosphere() {
  const { theme } = useKelir();
  const config = KELIR_ATMOSPHERES[theme];
  const { current, previous, previousTheme, currentRef, previousRef } =
    useAtmosphereCrossfade(config, theme);
  const previousSignature = KELIR_ATMOSPHERE_SIGNATURES[previousTheme ?? theme];

  return (
    <Box
      aria-hidden
      suppressHydrationWarning
      sx={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      {previous ? (
        <Box
          ref={previousRef}
          sx={{ position: "absolute", inset: 0 }}
          suppressHydrationWarning
        >
          <AtmosphereStack
            config={previous}
            parallax={false}
            signature={previousSignature}
            liquid={false}
          />
        </Box>
      ) : null}
      <Box
        ref={currentRef}
        sx={{ position: "absolute", inset: 0 }}
        suppressHydrationWarning
      >
        <AtmosphereStack
          config={current}
          parallax={PARALLAX.has(theme)}
          signature={KELIR_ATMOSPHERE_SIGNATURES[theme]}
          liquid={theme === "liquid-glass"}
        />
      </Box>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage: atmosphereOverlay(theme),
        }}
      />
    </Box>
  );
}
