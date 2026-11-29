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

export function readMotionVar(name: string, fallback: number): number {
  if (typeof window === "undefined") return fallback;
  const raw = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  if (!raw) return fallback;
  const value = Number.parseFloat(raw);
  if (Number.isNaN(value)) return fallback;
  return raw.endsWith("ms") ? value : value * 1000;
}

export function animateEntry(
  element: HTMLElement | null,
  options: EntryMotionOptions = {},
): () => void {
  if (!element || prefersReducedMotion()) return () => {};

  const duration =
    options.duration ?? readMotionVar("--motion-duration-entry", 420);
  const delay = options.delay ?? 0;
  const distance =
    options.distance ?? readMotionVar("--motion-entry-translate-y", 16);
  const ease = options.ease ?? "outExpo";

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

  const duration =
    options.duration ?? readMotionVar("--motion-duration-entry", 420);
  const delay = options.delay ?? 0;
  const distance =
    options.distance ?? readMotionVar("--motion-entry-translate-y", 16);
  const ease = options.ease ?? "outExpo";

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