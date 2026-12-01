"use client";

import { animate, stagger } from "animejs";
import * as React from "react";
import type { MotionProfile } from "../kelir-design/kelir-motion-profiles";
import { KELIR_MOTION_ROLES } from "../kelir-design/kelir-motion-tokens";
import { useReducedMotion } from "./kit-reduced-motion";

export function useStaggerMotion<T extends HTMLElement>(
  profile: MotionProfile,
  selector?: string,
) {
  const ref = React.useRef<T>(null);
  const reduced = useReducedMotion();
  const [, , , duration, ease] = profile;

  React.useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    const children = selector
      ? Array.from(node.querySelectorAll<HTMLElement>(selector))
      : Array.from(node.children).filter(
          (child): child is HTMLElement => child instanceof HTMLElement,
        );
    if (children.length === 0) return;
    const animation = animate(children, {
      opacity: [0, 1],
      translateY: [10, 0],
      delay: stagger(KELIR_MOTION_ROLES.stagger),
      duration,
      ease,
    });
    return () => {
      animation.cancel();
    };
  }, [duration, ease, reduced, selector]);

  return ref;
}
