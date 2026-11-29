"use client";

import * as React from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const TRANSPARENCY_QUERY = "(prefers-reduced-transparency: reduce)";

function matches(query: string): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(query).matches
  );
}

export function prefersReducedMotion(): boolean {
  return matches(QUERY);
}

export function prefersReducedTransparency(): boolean {
  return matches(TRANSPARENCY_QUERY);
}

export function subscribeReducedMotion(listener: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const media = window.matchMedia(QUERY);
  if (typeof media.addEventListener === "function") {
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }
  media.addListener(listener);
  return () => media.removeListener(listener);
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(prefersReducedMotion);
  React.useEffect(() => subscribeReducedMotion(() => setReduced(prefersReducedMotion())), []);
  return reduced;
}

export function useReducedTransparency(): boolean {
  const [reduced, setReduced] = React.useState(prefersReducedTransparency);
  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const media = window.matchMedia(TRANSPARENCY_QUERY);
    const update = () => setReduced(media.matches);
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    }
    media.addListener(update);
    return () => media.removeListener(update);
  }, []);
  return reduced;
}