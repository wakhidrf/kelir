"use client";

import * as React from "react";
import {
  KELIR_MOTION_PROFILES,
  type MotionProfile,
} from "../kelir-design/kelir-motion-profiles";
import { KelirContext } from "../kelir-provider";

export function useKelirMotion(): MotionProfile {
  const theme = React.useContext(KelirContext)?.theme;
  return KELIR_MOTION_PROFILES[theme ?? "aurora-ui"];
}
