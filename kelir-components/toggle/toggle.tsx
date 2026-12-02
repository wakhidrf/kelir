"use client";

import MuiToggleButton from "@mui/material/ToggleButton";
import * as React from "react";
import { css } from "../../kelir-kit/kit-create-css";
import type { ToggleProps } from "../../kelir-kit/kit-forms-choice";
import { useKelirMotion } from "../../kelir-kit/kit-use-kelir-motion";
import { useFeedbackMotion } from "../../kelir-kit/kit-use-motion-feedback";

export function Toggle({
  pressed: pressedProp,
  defaultPressed,
  onPressedChange,
  children,
  disabled,
  id,
  "aria-label": ariaLabel,
}: ToggleProps) {
  const profile = useKelirMotion();
  const ref = useFeedbackMotion<HTMLButtonElement>(profile);
  // Standalone uncontrolled (MuiToggleButton without a group has no
  // defaultSelected): state owned by the kit when `pressed` isn't provided.
  const [inner, setInner] = React.useState(defaultPressed ?? false);
  const pressed = pressedProp ?? inner;
  const flip = () => {
    const next = !pressed;
    if (pressedProp === undefined) setInner(next);
    onPressedChange?.(next);
  };
  return (
    <MuiToggleButton
      ref={ref}
      data-kelir-no-motion
      value="kelir-toggle"
      selected={pressed}
      onChange={flip}
      disabled={disabled}
      id={id}
      aria-label={ariaLabel ?? children}
      sx={{
        backgroundColor: css.colors.surface,
        borderRadius: css.radius.button,
        border: `1px solid ${css.border.light}`,
        boxShadow: css.shadows.convex,
        color: css.colors.textPrimary,
        fontFamily: "inherit",
        fontSize: "14px",
        textTransform: "none",
        padding: `10px ${css.layout.space.lg}`,
        "&:hover": {
          backgroundColor: css.colors.surface,
          boxShadow: css.shadows.concave,
        },
        "&.Mui-selected": {
          backgroundColor: css.colors.primary,
          color: css.on.primary,
          borderColor: css.colors.primary,
          boxShadow: css.shadows.concave,
        },
        "&.Mui-selected:hover": {
          backgroundColor: css.colors.primary,
        },
      }}
    >
      {children}
    </MuiToggleButton>
  );
}
