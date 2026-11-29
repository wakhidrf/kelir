"use client";

import { animate, stagger } from "animejs";
import * as React from "react";
import { KELIR_MOTION_PROFILES } from "../kelir-design/kelir-motion-profiles";
import { KELIR_MOTION_ROLES } from "../kelir-design/kelir-motion-tokens";
import { prefersReducedMotion } from "../kelir-kit/kit-js-motion";
import { useKelir } from "../kelir-provider";
import { useThemeInteractions } from "./theme-motion-events";
import { useOverlayMotion } from "./theme-motion-overlays";
import { usePointerSignature } from "./theme-motion-pointer";

export function ThemeMotion() {
  const { theme } = useKelir();
  const profile = KELIR_MOTION_PROFILES[theme];
  const [, , , duration, ease, signature] = profile;

  useThemeInteractions(profile);
  useOverlayMotion();
  usePointerSignature(true);

  React.useEffect(() => {
    if (prefersReducedMotion()) return;
    const container = document.querySelector<HTMLElement>(
      "[data-kelir-stagger]",
    );
    if (!container) return;
    const children = Array.from(container.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    if (children.length === 0) return;

    const animation = animate(children, {
      opacity: [0, 1],
      translateY: [12, 0],
      delay: stagger(KELIR_MOTION_ROLES.stagger),
      duration: KELIR_MOTION_ROLES.page.duration,
      ease: KELIR_MOTION_ROLES.page.ease,
    });
    return () => {
      animation.cancel();
    };
  }, [theme]);

  React.useEffect(() => {
    if (prefersReducedMotion()) return;
    const target = document.querySelector<HTMLElement>(
      "[data-kelir-signature]",
    );
    if (!target) return;

    const base = { duration, ease };
    let animation: { cancel: () => void };
    if (signature === "rise") {
      animation = animate(target, {
        opacity: [0, 1],
        translateY: [24, 0],
        ...base,
      });
    } else if (signature === "scale") {
      animation = animate(target, {
        opacity: [0, 1],
        scale: [0.96, 1],
        ...base,
      });
    } else if (signature === "blur") {
      animation = animate(target, {
        opacity: [0, 1],
        filter: ["blur(8px)", "blur(0px)"],
        ...base,
      });
    } else if (signature === "slide") {
      animation = animate(target, {
        opacity: [0, 1],
        translateX: [-24, 0],
        ...base,
      });
    } else {
      animation = animate(target, { opacity: [0, 1], ...base });
    }

    return () => {
      animation.cancel();
    };
  }, [duration, ease, signature]);

  return null;
}