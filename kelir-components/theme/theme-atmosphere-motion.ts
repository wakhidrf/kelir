"use client";

import { animate } from "animejs";
import * as React from "react";
import type { AtmosphereConfig } from "../../kelir-design/kelir-atmospheres";
import { useReducedMotion } from "../../kelir-kit/kit-reduced-motion";

export function useIdleLayers(
  refs: React.RefObject<Array<HTMLDivElement | null>>,
  config: AtmosphereConfig,
) {
  const reduced = useReducedMotion();
  React.useEffect(() => {
    if (reduced) return;
    const targets = config.layers.reduce<HTMLDivElement[]>(
      (nodes, layer, index) => {
        if (!layer.animate) return nodes;
        const node = refs.current[index];
        if (node) nodes.push(node);
        return nodes;
      },
      [],
    );
    if (targets.length === 0) return;

    const animation = animate(targets, {
      translateX: [
        { from: -24, to: 24 },
        { from: 24, to: -24 },
      ],
      translateY: [
        { from: -12, to: 12 },
        { from: 12, to: -12 },
      ],
      scale: [
        { from: 1, to: 1.08 },
        { from: 1.08, to: 1 },
      ],
      duration: 14000,
      loop: true,
      alternate: true,
      ease: "inOutSine",
    });

    const visibility = () => {
      if (document.hidden) animation.pause();
      else animation.play();
    };
    document.addEventListener("visibilitychange", visibility);

    return () => {
      document.removeEventListener("visibilitychange", visibility);
      animation.cancel();
    };
  }, [config, refs, reduced]);
}

export function useParallax(
  ref: React.RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  const reduced = useReducedMotion();
  React.useEffect(() => {
    if (!enabled || reduced) return;
    const node = ref.current;
    if (!node) return;

    const move = (event: PointerEvent) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 24;
      const y = (event.clientY / window.innerHeight - 0.5) * 16;
      animate(node, {
        translateX: x,
        translateY: y,
        duration: 700,
        ease: "outQuad",
      });
    };
    const reset = () => {
      animate(node, {
        translateX: 0,
        translateY: 0,
        duration: 700,
        ease: "outQuad",
      });
    };

    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
    };
  }, [enabled, reduced, ref]);
}
