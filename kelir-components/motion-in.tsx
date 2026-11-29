"use client";

import * as React from "react";
import { useMotionIn } from "../kelir-kit/kit-use-motion";

export interface MotionInProps {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
}

export function MotionIn({ children, delay, distance, duration }: MotionInProps) {
  const ref = useMotionIn<HTMLDivElement>({ delay, distance, duration });

  return <div ref={ref}>{children}</div>;
}