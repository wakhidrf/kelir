"use client";

import MuiBox from "@mui/material/Box";
import MuiButton from "@mui/material/Button";
import type * as React from "react";
import type { ButtonProps } from "../../kelir-kit/kit-actions";
import { useKelirMotion } from "../../kelir-kit/kit-use-kelir-motion";
import { useFeedbackMotion } from "../../kelir-kit/kit-use-motion-feedback";
import { getButtonStyles } from "./button-styles";
import { getButtonSx } from "./button-sx";
export function Button({
  children,
  startIcon,
  endIcon,
  endContent,
  variant = "primary",
  align = "center",
  size = "md",
  onClick,
  type = "button",
  form,
  disabled,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedby,
  id,
}: ButtonProps) {
  const profile = useKelirMotion();
  const ref = useFeedbackMotion<HTMLButtonElement>(profile);
  const getStyles = (): React.CSSProperties =>
    getButtonStyles(variant, size, align);
  return (
    <MuiButton
      ref={ref}
      data-kelir-no-motion
      variant="text"
      disabled={disabled}
      onClick={onClick}
      type={type}
      form={form}
      id={id}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedby}
      startIcon={startIcon}
      endIcon={endIcon}
      style={getStyles()}
      sx={getButtonSx(variant, size)}
    >
      {children}
      {endContent ? (
        <MuiBox
          component="span"
          sx={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            fontSize: "inherit",
          }}
        >
          {endContent}
        </MuiBox>
      ) : null}
    </MuiButton>
  );
}
