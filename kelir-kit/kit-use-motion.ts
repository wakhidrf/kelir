"use client";

import * as React from "react";
import { animateEntry, type EntryMotionOptions } from "./kit-js-motion";
import { useReducedMotion } from "./kit-reduced-motion";

export function useMotionIn<T extends HTMLElement>(
  options: EntryMotionOptions = {},
) {
  const ref = React.useRef<T>(null);
  const reduced = useReducedMotion();
  const { duration, delay, distance } = options;

  React.useEffect(() => {
    if (!ref.current || reduced) return;
    return animateEntry(ref.current, { duration, delay, distance });
  }, [duration, delay, distance, reduced]);

  return ref;
}
