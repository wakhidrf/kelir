"use client";

import MuiBox from "@mui/material/Box";
import type * as React from "react";
import { useMotionIn } from "../kelir-kit/kit-use-motion";

export interface MotionInProps {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
  fill?: boolean;
}

export function MotionIn({
  children,
  delay,
  distance,
  duration,
  fill = false,
}: MotionInProps) {
  const ref = useMotionIn<HTMLDivElement>({ delay, distance, duration });

  return (
    <MuiBox
      ref={ref}
      sx={
        fill
          ? { height: "100%", display: "flex", flexDirection: "column" }
          : undefined
      }
    >
      {children}
    </MuiBox>
  );
}
