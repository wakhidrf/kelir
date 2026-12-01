import { animate } from "animejs";
import { prefersReducedMotion } from "./kit-reduced-motion";

export { prefersReducedMotion } from "./kit-reduced-motion";

export type EntryMotionOptions = {
  duration?: number;
  delay?: number;
  distance?: number;
  ease?: string;
};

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
