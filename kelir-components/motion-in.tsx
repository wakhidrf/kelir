"use client";

import * as React from "react";
import { useMotionIn } from "../kelir-kit/kit-use-motion";

export interface MotionInProps {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function MotionIn({
  children,
  delay,
  distance,
  duration,
  className,
  style,
}: MotionInProps) {
  const ref = useMotionIn<HTMLDivElement>({ delay, distance, duration });

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}