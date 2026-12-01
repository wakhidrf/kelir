"use client";

import { animate } from "animejs";
import { prefersReducedMotion } from "./kit-reduced-motion";

export function animateFlip(
  container: HTMLElement,
  mutate: () => void,
  duration = 280,
  selector = "[data-kelir-flip]",
): void {
  if (prefersReducedMotion()) {
    mutate();
    return;
  }
  const before = new Map<Element, DOMRect>();
  container.querySelectorAll<HTMLElement>(selector).forEach((node) => {
    before.set(node, node.getBoundingClientRect());
  });
  mutate();
  requestAnimationFrame(() => {
    container.querySelectorAll<HTMLElement>(selector).forEach((node) => {
      const previous = before.get(node);
      if (!previous) return;
      const next = node.getBoundingClientRect();
      const dx = previous.left - next.left;
      const dy = previous.top - next.top;
      if (dx === 0 && dy === 0) return;
      animate(node, {
        translateX: [dx, 0],
        translateY: [dy, 0],
        duration,
        ease: "outQuad",
      });
    });
  });
}
