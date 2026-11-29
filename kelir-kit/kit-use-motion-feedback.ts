"use client";

import { animate } from "animejs";
import * as React from "react";
import type { MotionProfile } from "../kelir-design/kelir-motion-profiles";
import { useReducedMotion } from "./kit-reduced-motion";

export function useFeedbackMotion<T extends HTMLElement>(profile: MotionProfile) {
  const ref = React.useRef<T>(null);
  const reduced = useReducedMotion();
  const animations = new Set<{ cancel: () => void }>();
  const [hoverScale, pressScale, lift, duration, ease] = profile;

  React.useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    const over = () => {
      animations.add(animate(node, {
        scale: [1, hoverScale],
        translateY: [0, -lift],
        duration,
        ease,
      }));
    };
    const out = () => {
      animations.add(animate(node, {
        scale: [hoverScale, 1],
        translateY: [-lift, 0],
        duration,
        ease,
      }));
    };
    const down = () => {
      animations.add(animate(node, { scale: [hoverScale, pressScale], duration: 120, ease: "outQuad" }));
    };
    const up = () => {
      animations.add(animate(node, { scale: [pressScale, hoverScale], duration: 120, ease: "outQuad" }));
    };
    node.addEventListener("pointerenter", over);
    node.addEventListener("pointerleave", out);
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", up);
    return () => {
      node.removeEventListener("pointerenter", over);
      node.removeEventListener("pointerleave", out);
      node.removeEventListener("pointerdown", down);
      node.removeEventListener("pointerup", up);
      node.removeEventListener("pointercancel", up);
      for (const animation of animations) animation.cancel();
      animations.clear();
    };
  }, [hoverScale, pressScale, lift, duration, ease, reduced]);

  return ref;
}

export function useFocusMotion<T extends HTMLElement>(profile: MotionProfile) {
  const ref = React.useRef<T>(null);
  const reduced = useReducedMotion();
  const animations = new Set<{ cancel: () => void }>();
  const [, , , duration, ease] = profile;

  React.useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    const focus = () => {
      animations.add(animate(node, { scale: [1, 1.01], duration, ease }));
    };
    const blur = () => {
      animations.add(animate(node, { scale: [1.01, 1], duration, ease }));
    };
    node.addEventListener("focus", focus);
    node.addEventListener("blur", blur);
    return () => {
      node.removeEventListener("focus", focus);
      node.removeEventListener("blur", blur);
      for (const animation of animations) animation.cancel();
      animations.clear();
    };
  }, [duration, ease, reduced]);

  return ref;
}

export function useChangeMotion<T extends HTMLElement>(
  profile: MotionProfile,
  changeKey: string,
) {
  const ref = React.useRef<T>(null);
  const reduced = useReducedMotion();
  const [, , , duration, ease] = profile;

  React.useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    const animation = animate(node, {
      opacity: [0, 1],
      translateY: [8, 0],
      duration,
      ease,
    });
    return () => {
      animation.cancel();
    };
  }, [changeKey, duration, ease, reduced]);

  return ref;
}