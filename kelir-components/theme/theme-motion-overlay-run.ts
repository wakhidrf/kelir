import { animate, stagger } from "animejs";
import { KELIR_MOTION_ROLES } from "../../kelir-design/kelir-motion-tokens";

const OVERLAYS =
  ".MuiDialog-paper, .MuiDrawer-paper, .MuiPopover-paper, .MuiMenu-paper, .MuiTooltip-tooltip";

export function runOverlayAnimations(
  seen: WeakSet<Element>,
  track: (animation: { cancel: () => void }) => void,
) {
  for (const node of document.querySelectorAll<HTMLElement>(OVERLAYS)) {
    if (seen.has(node)) continue;
    seen.add(node);
    if (node.matches(".MuiDialog-paper")) {
      track(
        animate(node, {
          opacity: [0, 1],
          scale: [0.96, 1],
          duration: KELIR_MOTION_ROLES.overlay.duration,
          ease: KELIR_MOTION_ROLES.overlay.ease,
        }),
      );
    } else if (node.matches(".MuiDrawer-paper")) {
      track(
        animate(node, {
          opacity: [0, 1],
          translateX: [-24, 0],
          duration: KELIR_MOTION_ROLES.overlay.duration,
          ease: KELIR_MOTION_ROLES.overlay.ease,
        }),
      );
    } else if (node.matches(".MuiTooltip-tooltip")) {
      track(
        animate(node, {
          opacity: [0, 1],
          translateY: [4, 0],
          duration: 180,
          ease: "outQuad",
        }),
      );
    } else {
      track(
        animate(node, {
          opacity: [0, 1],
          scale: [0.96, 1],
          duration: KELIR_MOTION_ROLES.overlay.duration,
          ease: KELIR_MOTION_ROLES.overlay.ease,
        }),
      );
    }
    if (!node.matches(".MuiMenu-paper")) continue;
    const items = Array.from(
      node.querySelectorAll<HTMLElement>(".MuiMenuItem-root"),
    );
    if (items.length === 0) continue;
    track(
      animate(items, {
        opacity: [0, 1],
        translateX: [-8, 0],
        delay: stagger(KELIR_MOTION_ROLES.stagger),
        duration: 200,
        ease: "outQuad",
      }),
    );
  }
  for (const node of document.querySelectorAll<HTMLElement>(
    ".MuiSnackbarContent-root",
  )) {
    if (seen.has(node)) continue;
    seen.add(node);
    track(
      animate(node, {
        opacity: [0, 1],
        translateX: [24, 0],
        duration: KELIR_MOTION_ROLES.toast.duration,
        ease: KELIR_MOTION_ROLES.toast.ease,
      }),
    );
  }
}
