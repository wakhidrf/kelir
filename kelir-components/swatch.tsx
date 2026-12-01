import MuiBox from "@mui/material/Box";
import { css } from "../kelir-kit/kit-create-css";
import type { SwatchProps } from "../kelir-kit/kit-data-display-content";

const SWATCH_PX = {
  xs: 20,
  sm: 28,
  md: 32,
  lg: 40,
  xl: 48,
  "2xl": 56,
  "3xl": 64,
} as const;

export function swatchPx(size: NonNullable<SwatchProps["size"]>): number {
  return SWATCH_PX[size];
}

// Sealed color chip: kit-owned circle, no icon/avatar fallback. `color` fills;
// `borderColor` rings (default strong). No ...rest/style/sx/className.
export function Swatch({
  color,
  borderColor,
  size = "sm",
  id,
  "aria-label": ariaLabel,
}: SwatchProps) {
  const px = swatchPx(size);
  return (
    <MuiBox
      id={id}
      aria-label={ariaLabel}
      sx={{
        width: px,
        height: px,
        minWidth: px,
        minHeight: px,
        flex: "0 0 auto",
        borderRadius: "50%",
        backgroundColor: color,
        border: `1px solid ${borderColor ?? css.border.strong}`,
        boxSizing: "border-box",
      }}
    />
  );
}
