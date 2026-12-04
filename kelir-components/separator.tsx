import MuiDivider from "@mui/material/Divider";
import { css } from "../kelir-kit/kit-create-css";
import type { SeparatorProps } from "../kelir-kit/kit-data-display-data";
import { textSecondary } from "../kelir-kit/kit-surface-tokens";

// Sealed separator (P1c STYLE.md §6): MUI base for multi-platform; only
// contract props — no ...rest to the DOM, no consumer style/sx/className/variant
// Line + label typography owned by the kit.
export function Separator({
  label,
  orientation = "horizontal",
  id,
  "aria-label": ariaLabel,
}: SeparatorProps) {
  return (
    <MuiDivider
      orientation={orientation}
      id={id}
      aria-label={ariaLabel}
      sx={{
        borderColor: css.divider,
        margin: `${css.layout.space.md} 0`,
        fontFamily: "inherit",
        color: textSecondary,
        fontSize: "12px",
      }}
    >
      {label}
    </MuiDivider>
  );
}
