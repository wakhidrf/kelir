"use client";

import { animate } from "animejs";
import * as React from "react";
import { KELIR_MOTION_ROLES } from "../kelir-design/kelir-motion-tokens";
import { prefersReducedMotion } from "../kelir-kit/kit-js-motion";

export function useOverlayMotion() {
  React.useEffect(() => {
    if (prefersReducedMotion()) return;
    const seen = new WeakSet<Element>();

    const run = () => {
      const dialogs = document.querySelectorAll<HTMLElement>(
        ".MuiDialog-paper",
      );
      for (const node of dialogs) {
        if (seen.has(node)) continue;
        seen.add(node);
        animate(node, {
          opacity: [0, 1],
          scale: [0.96, 1],
          duration: KELIR_MOTION_ROLES.overlay.duration,
          ease: KELIR_MOTION_ROLES.overlay.ease,
        });
      }
      const toasts =
        document.querySelectorAll<HTMLElement>(".MuiSnackbarContent-root");
      for (const node of toasts) {
        if (seen.has(node)) continue;
        seen.add(node);
        animate(node, {
          opacity: [0, 1],
          translateX: [24, 0],
          duration: KELIR_MOTION_ROLES.toast.duration,
          ease: KELIR_MOTION_ROLES.toast.ease,
        });
      }
    };

    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const summary = event.target.closest(".MuiAccordionSummary-root");
      const icon = summary?.querySelector(
        ".MuiAccordionSummary-expandIconWrapper",
      );
      if (!(icon instanceof HTMLElement)) return;
      animate(icon, {
        scale: [1, 0.92, 1],
        duration: 200,
        ease: "outQuad",
      });
    };

    const observer = new MutationObserver(run);
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("click", click);
    run();

    return () => {
      observer.disconnect();
      document.removeEventListener("click", click);
    };
  }, []);
}