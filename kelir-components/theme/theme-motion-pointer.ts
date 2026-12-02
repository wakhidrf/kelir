"use client";

import { animate } from "animejs";
import * as React from "react";
import { useReducedMotion } from "../../kelir-kit/kit-reduced-motion";

export function usePointerSignature(enabled: boolean) {
  const reduced = useReducedMotion();

  React.useEffect(() => {
    if (!enabled || reduced) return;

    const move = (event: PointerEvent) => {
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      const tilt = document.querySelector<HTMLElement>("[data-kelir-tilt]");
      if (tilt) {
        animate(tilt, {
          rotateX: -y * 6,
          rotateY: x * 6,
          transformPerspective: 800,
          duration: 300,
          ease: "outQuad",
        });
      }
      const magnetic = document.querySelector<HTMLElement>(
        "[data-kelir-magnetic]",
      );
      if (magnetic) {
        animate(magnetic, {
          translateX: x * 10,
          translateY: y * 8,
          duration: 300,
          ease: "outQuad",
        });
      }
      const liquid = document.querySelector<HTMLElement>(
        "[data-kelir-liquid-highlight]",
      );
      if (liquid) {
        animate(liquid, {
          translateX: x * 40,
          translateY: y * 24,
          duration: 400,
          ease: "outQuad",
        });
      }
    };
    const reset = () => {
      for (const selector of [
        "[data-kelir-tilt]",
        "[data-kelir-magnetic]",
        "[data-kelir-liquid-highlight]",
      ]) {
        const node = document.querySelector<HTMLElement>(selector);
        if (!node) continue;
        animate(node, {
          rotateX: 0,
          rotateY: 0,
          translateX: 0,
          translateY: 0,
          duration: 400,
          ease: "outQuad",
        });
      }
    };

    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
    };
  }, [enabled, reduced]);
}
