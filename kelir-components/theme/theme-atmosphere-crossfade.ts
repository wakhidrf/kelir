"use client";

import { animate } from "animejs";
import * as React from "react";
import type { AtmosphereConfig } from "../../kelir-design/kelir-atmospheres";
import type { Theme } from "../../kelir-kit/kit-provider";
import { useReducedMotion } from "../../kelir-kit/kit-reduced-motion";

export function useAtmosphereCrossfade(config: AtmosphereConfig, theme: Theme) {
  const [current, setCurrent] = React.useState(config);
  const [previous, setPrevious] = React.useState<AtmosphereConfig | null>(null);
  const [previousTheme, setPreviousTheme] = React.useState<Theme | null>(null);
  const currentRef = React.useRef<HTMLDivElement>(null);
  const previousRef = React.useRef<HTMLDivElement>(null);
  const lastTheme = React.useRef(theme);
  const reduced = useReducedMotion();

  if (current !== config) {
    setPrevious(current);
    setPreviousTheme(lastTheme.current);
    lastTheme.current = theme;
    setCurrent(config);
  }

  React.useEffect(() => {
    if (!current) return;
    if (reduced) {
      setPrevious(null);
      setPreviousTheme(null);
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
    const timer = window.setTimeout(() => {
      setPrevious(null);
      setPreviousTheme(null);
    }, 500);
    return () => {
      for (const animation of animations) animation.cancel();
      window.clearTimeout(timer);
    };
  }, [current, reduced]);

  return { current, previous, previousTheme, currentRef, previousRef };
}
