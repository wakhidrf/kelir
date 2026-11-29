"use client";

import { animate, stagger } from "animejs";
import * as React from "react";
import { KELIR_MOTION_ROLES } from "../kelir-design/kelir-motion-tokens";
import { useReducedMotion } from "../kelir-kit/kit-reduced-motion";

const OVERLAYS =
  ".MuiDialog-paper, .MuiDrawer-paper, .MuiPopover-paper, .MuiMenu-paper, .MuiTooltip-tooltip";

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
      for (const node of document.querySelectorAll<HTMLElement>(OVERLAYS)) {
        if (seen.has(node)) continue;
        seen.add(node);
        if (node.matches(".MuiDialog-paper")) {
          track(animate(node, { opacity: [0, 1], scale: [0.96, 1], duration: KELIR_MOTION_ROLES.overlay.duration, ease: KELIR_MOTION_ROLES.overlay.ease }));
        } else if (node.matches(".MuiDrawer-paper")) {
          track(animate(node, { opacity: [0, 1], translateX: [-24, 0], duration: KELIR_MOTION_ROLES.overlay.duration, ease: KELIR_MOTION_ROLES.overlay.ease }));
        } else if (node.matches(".MuiTooltip-tooltip")) {
          track(animate(node, { opacity: [0, 1], translateY: [4, 0], duration: 180, ease: "outQuad" }));
        } else {
          track(animate(node, { opacity: [0, 1], scale: [0.96, 1], duration: KELIR_MOTION_ROLES.overlay.duration, ease: KELIR_MOTION_ROLES.overlay.ease }));
        }
        if (node.matches(".MuiMenu-paper")) {
          const items = Array.from(node.querySelectorAll<HTMLElement>(".MuiMenuItem-root"));
          if (items.length > 0) {
            track(animate(items, { opacity: [0, 1], translateX: [-8, 0], delay: stagger(KELIR_MOTION_ROLES.stagger), duration: 200, ease: "outQuad" }));
          }
        }
      }
      for (const node of document.querySelectorAll<HTMLElement>(".MuiSnackbarContent-root")) {
        if (seen.has(node)) continue;
        seen.add(node);
        track(animate(node, { opacity: [0, 1], translateX: [24, 0], duration: KELIR_MOTION_ROLES.toast.duration, ease: KELIR_MOTION_ROLES.toast.ease }));
      }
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
      const icon = summary?.querySelector(".MuiAccordionSummary-expandIconWrapper");
      if (!(icon instanceof HTMLElement)) return;
      track(animate(icon, { scale: [1, 0.92, 1], duration: 200, ease: "outQuad" }));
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