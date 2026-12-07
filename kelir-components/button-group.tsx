import MuiButtonGroup from "@mui/material/ButtonGroup";
import type { ButtonGroupProps } from "../kelir-kit/kit-actions";
import { css } from "../kelir-kit/kit-create-css";

export function ButtonGroup({
  children,
  disabled,
  id,
  "aria-label": ariaLabel,
}: ButtonGroupProps) {
  return (
    <MuiButtonGroup
      disabled={disabled}
      id={id}
      aria-label={ariaLabel}
      sx={{
        backgroundColor: css.colors.surface,
        borderRadius: css.radius.button,
        // Inset ring instead of a border so the group frame adds no layout
        // height: the group is exactly as tall as the buttons it holds, keeping
        // it level with the neighbouring Select/ToggleGroup header controls.
        boxShadow: `${css.shadows.convex}, inset 0 0 0 1px ${css.border.light}`,
        color: css.colors.textPrimary,
        fontFamily: "inherit",
        gap: css.layout.space.sm,
        "& .MuiButton-root": {
          color: css.colors.textPrimary,
          backgroundColor: css.colors.surface,
        },
      }}
    >
      {children}
    </MuiButtonGroup>
  );
}
