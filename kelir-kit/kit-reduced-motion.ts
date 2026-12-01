"use client";

import * as React from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const TRANSPARENCY_QUERY = "(prefers-reduced-transparency: reduce)";
const SERVER_FALSE = () => false;

function matches(query: string): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(query).matches
  );
}

function subscribeTo(query: string, listener: () => void): () => void {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return () => {};
  }
  const media = window.matchMedia(query);
  if (typeof media.addEventListener === "function") {
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }
  media.addListener(listener);
  return () => media.removeListener(listener);
}

export function prefersReducedMotion(): boolean {
  return matches(QUERY);
}

export function prefersReducedTransparency(): boolean {
  return matches(TRANSPARENCY_QUERY);
}

export function subscribeReducedMotion(listener: () => void): () => void {
  return subscribeTo(QUERY, listener);
}

export function subscribeReducedTransparency(listener: () => void): () => void {
  return subscribeTo(TRANSPARENCY_QUERY, listener);
}

export function useReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    prefersReducedMotion,
    SERVER_FALSE,
  );
}

export function useReducedTransparency(): boolean {
  return React.useSyncExternalStore(
    subscribeReducedTransparency,
    prefersReducedTransparency,
    SERVER_FALSE,
  );
}
