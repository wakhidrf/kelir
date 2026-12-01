"use client";

import Box from "@mui/material/Box";
import { animate } from "animejs";
import * as React from "react";
import { KELIR_MOTION_ROLES } from "../kelir-design/kelir-motion-tokens";
import { useReducedMotion } from "../kelir-kit/kit-reduced-motion";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
}

export function Reveal({ children, delay = 0 }: RevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  React.useEffect(() => {
    if (reduced) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          animate(node, {
            opacity: [0, 1],
            translateY: [16, 0],
            duration: KELIR_MOTION_ROLES.reveal.duration,
            delay,
            ease: KELIR_MOTION_ROLES.reveal.ease,
          });
          observer.unobserve(node);
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [delay, reduced]);

  return <Box ref={ref}>{children}</Box>;
}
