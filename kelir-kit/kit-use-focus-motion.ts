"use client";

import { animate } from "animejs";
import * as React from "react";
import type { MotionProfile } from "../kelir-design/kelir-motion-profiles";
import { useReducedMotion } from "./kit-reduced-motion";

export function useFocusMotion<T extends HTMLElement>(profile: MotionProfile) {
  const ref = React.useRef<T>(null);
  const reduced = useReducedMotion();
  const [, , , duration, ease] = profile;

  React.useEffect(() => {
    const animations = new Set<{ cancel: () => void }>();
    const node = ref.current;
    if (!node || reduced) return;
    const focus = () => {
      animations.add(animate(node, { scale: [1, 1.01], duration, ease }));
    };
    const blur = () => {
      animations.add(animate(node, { scale: [1.01, 1], duration, ease }));
    };
    node.addEventListener("focus", focus);
    node.addEventListener("blur", blur);
    return () => {
      node.removeEventListener("focus", focus);
      node.removeEventListener("blur", blur);
      for (const animation of animations) animation.cancel();
      animations.clear();
    };
  }, [duration, ease, reduced]);

  return ref;
}
