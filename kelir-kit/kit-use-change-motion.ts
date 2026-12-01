"use client";

import { animate } from "animejs";
import * as React from "react";
import type { MotionProfile } from "../kelir-design/kelir-motion-profiles";
import { useReducedMotion } from "./kit-reduced-motion";

export function useChangeMotion<T extends HTMLElement>(
  profile: MotionProfile,
  changeKey: string,
) {
  const ref = React.useRef<T>(null);
  const reduced = useReducedMotion();
  const [, , , duration, ease] = profile;

  React.useEffect(() => {
    void changeKey;
    const node = ref.current;
    if (!node || reduced) return;
    const animation = animate(node, {
      opacity: [0, 1],
      translateY: [8, 0],
      duration,
      ease,
    });
    return () => {
      animation.cancel();
    };
  }, [changeKey, duration, ease, reduced]);

  return ref;
}
