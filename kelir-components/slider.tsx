"use client";

import MuiSlider from "@mui/material/Slider";
import { css } from "../kelir-kit/kit-create-css";
import type { SliderProps } from "../kelir-kit/kit-forms-choice";
import { useKelirMotion } from "../kelir-kit/kit-use-kelir-motion";
import { useFeedbackMotion } from "../kelir-kit/kit-use-motion-feedback";

export function Slider({
  value,
  defaultValue,
  onChange,
  min,
  max,
  step,
  disabled,
  id,
  "aria-label": ariaLabel,
}: SliderProps) {
  const profile = useKelirMotion();
  const ref = useFeedbackMotion<HTMLSpanElement>(profile);
  return (
    <MuiSlider
      ref={ref}
      data-kelir-no-motion
      value={value}
      defaultValue={defaultValue}
      onChange={(_e, next) => {
        // Single-value contract: MUI range (number[]) is outside the contract —
        // take the first bound so onChange(number) is total.
        onChange?.(Array.isArray(next) ? (next[0] ?? 0) : next);
      }}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      id={id}
      aria-label={ariaLabel}
      sx={{
        color: css.colors.primary,
        "& .MuiSlider-thumb": {
          backgroundColor: css.colors.surface,
          boxShadow: css.shadows.convex,
          border: `2px solid ${css.colors.primary}`,
        },
        "& .MuiSlider-rail": {
          backgroundColor: css.track,
        },
      }}
    />
  );
}
