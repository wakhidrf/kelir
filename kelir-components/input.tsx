"use client";

import MuiInputBase from "@mui/material/InputBase";
import type * as React from "react";
import type { InputProps } from "../kelir-kit/kit-forms-input";
import { useFocusMotion } from "../kelir-kit/kit-use-motion-feedback";
import { useKelirMotion } from "../kelir-kit/kit-use-kelir-motion";
import { getInputStyle, inputRootSx } from "./input-styles";

// Sealed text field (P1c STYLE.md §6): MUI basis (MuiInputBase) for
// multi-platform; only contract props are forwarded - no ...rest to DOM,
// no consumer style/sx/className. `onChange` is semantic (receives a string,
// not an event) - the event→value adaptation belongs to the kit, not the consumer.
export function Input({
  value,
  defaultValue,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
  size = "md",
  id,
  "aria-label": ariaLabel,
}: InputProps) {
  const profile = useKelirMotion();
  const ref = useFocusMotion<HTMLInputElement>(profile);
  return (
    <MuiInputBase
      ref={ref}
      data-kelir-no-motion
      value={value}
      defaultValue={defaultValue}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      type={type}
      disabled={disabled}
      id={id}
      aria-label={ariaLabel}
      style={getInputStyle(size)}
      sx={inputRootSx}
    />
  );
}
