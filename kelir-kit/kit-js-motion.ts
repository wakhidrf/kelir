import { animate, stagger } from "animejs";

export type EntryMotionOptions = {
  duration?: number;
  delay?: number;
  distance?: number;
  ease?: string;
};

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function animateEntry(
  element: HTMLElement | null,
  options: EntryMotionOptions = {},
): () => void {
  if (!element || prefersReducedMotion()) return () => {};

  const {
    duration = 420,
    delay = 0,
    distance = 16,
    ease = "outExpo",
  } = options;

  const animation = animate(element, {
    opacity: [0, 1],
    translateY: [distance, 0],
    duration,
    delay,
    ease,
  });

  return () => animation.cancel();
}

export function animateStagger(
  elements: ArrayLike<HTMLElement>,
  step = 80,
  options: EntryMotionOptions = {},
): () => void {
  if (prefersReducedMotion()) return () => {};

  const {
    duration = 420,
    delay = 0,
    distance = 16,
    ease = "outExpo",
  } = options;

  const animation = animate(Array.from(elements), {
    opacity: [0, 1],
    translateY: [distance, 0],
    duration,
    delay: stagger(step, { start: delay }),
    ease,
  });

  return () => animation.cancel();
}

export function animatePress(element: HTMLElement | null): () => void {
  if (!element || prefersReducedMotion()) return () => {};

  const down = () => {
    animate(element, { scale: [1, 0.98], duration: 120, ease: "outQuad" });
  };
  const up = () => {
    animate(element, { scale: [0.98, 1], duration: 120, ease: "outQuad" });
  };

  element.addEventListener("pointerdown", down);
  element.addEventListener("pointerup", up);
  element.addEventListener("pointercancel", up);

  return () => {
    element.removeEventListener("pointerdown", down);
    element.removeEventListener("pointerup", up);
    element.removeEventListener("pointercancel", up);
  };
}