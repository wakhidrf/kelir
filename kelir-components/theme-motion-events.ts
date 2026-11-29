"use client";

import { animate } from "animejs";
import * as React from "react";
import type { MotionProfile } from "../kelir-design/kelir-motion-profiles";
import { useReducedMotion } from "../kelir-kit/kit-reduced-motion";

const INTERACTIVE = [
  ".MuiButton-root",
  ".MuiIconButton-root",
  ".MuiCard-root",
  "[data-kelir-motion]",
  ".MuiAccordionSummary-root",
  ".MuiTab-root",
  ".MuiToggleButton-root",
  ".MuiChip-root",
  ".MuiSwitch-root",
  ".MuiCheckbox-root",
  ".MuiSlider-root",
  ".MuiInputBase-root",
  ".MuiSelect-root",
  ".MuiNativeSelect-root",
  ".MuiPaginationItem-root",
  ".MuiMenuItem-root",
  ".MuiDialog-paper",
  ".MuiDrawer-paper",
  ".MuiPopover-paper",
  ".MuiMenu-paper",
].join(",");
const SKIP = "[data-kelir-no-motion]";

export function useThemeInteractions(profile: MotionProfile) {
  const [hoverScale, pressScale, lift, duration, ease] = profile;
  const reduced = useReducedMotion();

  React.useEffect(() => {
    if (reduced) return;

    const closest = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return null;
      const element = target.closest<HTMLElement>(INTERACTIVE);
      if (!element || element.closest(SKIP)) return null;
      return element;
    };
const isStableSurface = (element: HTMLElement) =>
        element.matches(".MuiCard-root, .MuiDialog-paper");
      const over = (event: PointerEvent) => {
        const element = closest(event.target);
        if (!element || element.matches(":disabled, [aria-disabled='true']")) return;
        if (
          event.relatedTarget instanceof Node &&
          element.contains(event.relatedTarget)
        )
          return;
        if (isStableSurface(element)) {
          animate(element, {
            filter: ["brightness(1)", "brightness(1.03)"],
            duration,
            ease,
          });
          return;
        }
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
        if (isStableSurface(element)) {
          animate(element, {
            filter: ["brightness(1.03)", "brightness(1)"],
            duration,
            ease,
          });
          return;
        }
        animate(element, {
          scale: [hoverScale, 1],
          translateY: [-lift, 0],
          duration,
          ease,
        });
      };
      const down = (event: PointerEvent) => {
        const element = closest(event.target);
        if (!element || element.matches(":disabled, [aria-disabled='true']")) return;
        if (isStableSurface(element)) return;
        animate(element, {
          scale: [hoverScale, pressScale],
          duration: 120,
          ease: "outQuad",
        });
      };
      const up = (event: PointerEvent) => {
        const element = closest(event.target);
        if (!element || isStableSurface(element)) return;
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
  }, [hoverScale, pressScale, lift, duration, ease, reduced]);
}