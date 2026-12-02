"use client";

import Box from "@mui/material/Box";
import type * as React from "react";
import { css } from "../../kelir-kit/kit-create-css";
import { getControlMetrics } from "../input/input-styles";
import {
  concaveShadow,
  formatDate,
  neumorphicBg,
  textPrimary,
  textSecondary,
} from "./date-picker-constants";

export function DatePickerTrigger({
  value,
  placeholder,
  onOpen,
}: {
  value: Date | null;
  placeholder?: string;
  onOpen: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  // Same control metrics as Input of the same size (#142): the trigger is a
  // field, so its padding/type come from the kit token scale.
  const { paddingBlock, paddingInline, fontSize } = getControlMetrics("md");
  return (
    <Box
      component="button"
      type="button"
      onClick={onOpen}
      sx={{
        width: "100%",
        textAlign: "left",
        backgroundColor: neumorphicBg,
        borderRadius: css.control.radius,
        boxShadow: concaveShadow,
        border: `1px solid ${css.border.light}`,
        padding: `${paddingBlock} ${paddingInline}`,
        color: value ? textPrimary : textSecondary,
        fontFamily: "inherit",
        fontSize,
        cursor: "pointer",
        transition: `all ${css.motion.duration.hover} ${css.motion.easing.curve}`,
      }}
    >
      {value ? formatDate(value) : placeholder || "Select date"}
    </Box>
  );
}
