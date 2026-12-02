"use client";

import MuiBox from "@mui/material/Box";
import * as React from "react";
import { css } from "../kelir-kit/kit-create-css";
import type { TextareaProps } from "../kelir-kit/kit-forms-input";
import { getControlMetrics } from "./input/input-styles";
import { Typography } from "./typography/typography";

export function Textarea({
  label,
  error,
  helperText,
  value,
  defaultValue,
  onChange,
  placeholder,
  rows,
  disabled,
  id,
  "aria-label": ariaLabel,
}: TextareaProps) {
  const [focused, setFocused] = React.useState(false);
  // Same control metrics as Input/Select of the same size (#142): padding and
  // font come from the kit token scale, not a per-component literal.
  const { paddingBlock, paddingInline, fontSize } = getControlMetrics("md");

  return (
    <MuiBox sx={{ width: "100%" }}>
      {label && <Typography variant="label-caps">{label}</Typography>}
      <MuiBox
        component="textarea"
        value={value}
        defaultValue={defaultValue}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        id={id}
        aria-label={ariaLabel ?? label}
        aria-invalid={error || undefined}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        sx={{
          width: "100%",
          boxSizing: "border-box",
          backgroundColor: css.colors.surface,
          borderRadius: css.control.radius,
          border: `1px solid ${
            error
              ? css.destructive
              : focused
                ? css.colors.primary
                : css.border.light
          }`,
          boxShadow: css.shadows.concave,
          backdropFilter: css.motion.blur.backdrop,
          WebkitBackdropFilter: css.motion.blur.backdrop,
          padding: `${paddingBlock} ${paddingInline}`,
          color: css.colors.textPrimary,
          fontFamily: "inherit",
          fontSize,
          outline: focused
            ? `${css.focusRing.width} solid ${css.focusRing.color}`
            : "none",
          outlineOffset: css.focusRing.offset,
          resize: "vertical",
          transition: `border ${css.motion.duration.hover} ${css.motion.easing.curve}`,
        }}
      />
      {helperText && (
        <MuiBox
          sx={{
            marginTop: css.layout.space.xs,
            fontSize: "12px",
            color: error ? css.destructive : css.colors.textSecondary,
            fontFamily: "inherit",
          }}
        >
          {helperText}
        </MuiBox>
      )}
    </MuiBox>
  );
}
