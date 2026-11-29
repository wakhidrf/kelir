"use client";

import { animate } from "animejs";
import * as React from "react";
import type { MotionProfile } from "../kelir-design/kelir-motion-profiles";
import { prefersReducedMotion } from "../kelir-kit/kit-js-motion";

const INTERACTIVE = [
  ".MuiButton-root",
  ".MuiIconButton-root",
  ".MuiCard-root",
  ".MuiPaper-root",
  ".MuiAccordionSummary-root",
  ".MuiTab-root",
  ".MuiToggleButton-root",
  ".MuiChip-root",
].join(",");

export function useThemeInteractions(profile: MotionProfile) {
  const [hoverScale, pressScale, lift, duration, ease] = profile;

  React.useEffect(() => {
    if (prefersReducedMotion()) return;

    const closest = (target: EventTarget | null) =>
      target instanceof Element
        ? target.closest<HTMLElement>(INTERACTIVE)
        : null;
    const over = (event: PointerEvent) => {
      const element = closest(event.target);
      if (!element || element.matches(":disabled")) return;
      if (
        event.relatedTarget instanceof Node &&
        element.contains(event.relatedTarget)
      )
        return;
      animate(element, {
        scale: [1, hoverScale],
        translateY: [0, -lift],
        duration,
        ease,
      });
    };
    const out = (event: PointerEvent) => {
      const element = closest(event.target);
      if (!element) return;
      animate(element, {
        scale: [hoverScale, 1],
        translateY: [-lift, 0],
        duration,
        ease,
      });
    };
    const down = (event: PointerEvent) => {
      const element = closest(event.target);
      if (!element || element.matches(":disabled")) return;
      animate(element, {
        scale: [hoverScale, pressScale],
        duration: 120,
        ease: "outQuad",
      });
    };
    const up = (event: PointerEvent) => {
      const element = closest(event.target);
      if (!element) return;
      animate(element, {
        scale: [pressScale, hoverScale],
        duration: 120,
        ease: "outQuad",
      });
    };

    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.addEventListener("pointerdown", down);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", up);

    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
    };
  }, [hoverScale, pressScale, lift, duration, ease]);
}