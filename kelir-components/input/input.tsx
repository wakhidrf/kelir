"use client";

import MuiInputBase from "@mui/material/InputBase";
import type { InputProps } from "../../kelir-kit/kit-forms-input";
import { useFocusMotion } from "../../kelir-kit/kit-use-focus-motion";
import { useKelirMotion } from "../../kelir-kit/kit-use-kelir-motion";
import { getInputStyle, inputRootSx } from "./input-styles";

// Sealed input field (P1c STYLE.md §6): MUI basis (MuiInputBase) for
// multi-platform; only contract props are forwarded - no ...rest to DOM,
// no consumer style/sx/className. `onChange` is semantic (receives a
// string, or FileList for type="file", not an event) - the event→value
// adaptation belongs to the kit, not the consumer.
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
  hidden = false,
  multiple = false,
  accept,
}: InputProps) {
  const profile = useKelirMotion();
  const ref = useFocusMotion<HTMLInputElement>(profile);
  return (
    <MuiInputBase
      ref={ref}
      data-kelir-no-motion
      value={value}
      defaultValue={defaultValue}
      onChange={(e) => {
        const target = e.target as HTMLInputElement;
        if (type === "file") {
          const files = target.files;
          if (files) onChange?.(files);
        } else {
          onChange?.(target.value);
        }
      }}
      placeholder={placeholder}
      type={type}
      disabled={disabled}
      id={id}
      aria-label={ariaLabel}
      inputProps={{
        ...(type === "file"
          ? { hidden, multiple: multiple || undefined, accept }
          : {}),
      }}
      sx={{ ...inputRootSx, ...getInputStyle(size) }}
    />
  );
}
