"use client";

import { animate } from "animejs";
import * as React from "react";
import { useReducedMotion } from "../../kelir-kit/kit-reduced-motion";
import { runOverlayAnimations } from "./theme-motion-overlay-run";

export function useOverlayMotion() {
  const reduced = useReducedMotion();

  React.useEffect(() => {
    if (reduced) return;
    const seen = new WeakSet<Element>();
    const animations = new Set<{ cancel: () => void }>();
    const track = (animation: { cancel: () => void }) => {
      animations.add(animation);
    };
    let frame = 0;

    const run = () => {
      runOverlayAnimations(seen, track);
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        run();
      });
    };
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const summary = event.target.closest(".MuiAccordionSummary-root");
      const icon = summary?.querySelector(
        ".MuiAccordionSummary-expandIconWrapper",
      );
      if (!(icon instanceof HTMLElement)) return;
      track(
        animate(icon, { scale: [1, 0.92, 1], duration: 200, ease: "outQuad" }),
      );
    };

    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("click", click);
    run();
    return () => {
      observer.disconnect();
      document.removeEventListener("click", click);
      if (frame) cancelAnimationFrame(frame);
      for (const animation of animations) animation.cancel();
      animations.clear();
    };
  }, [reduced]);
}
