"use client";

import * as React from "react";
import { useReducedMotion } from "./kit-reduced-motion";

export function usePresence(open: boolean, duration = 200): boolean {
  const [mounted, setMounted] = React.useState(open);
  const reduced = useReducedMotion();

  React.useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (reduced) {
      setMounted(false);
      return;
    }
    const timer = window.setTimeout(() => setMounted(false), duration);
    return () => window.clearTimeout(timer);
  }, [open, duration, reduced]);

  return mounted;
}
