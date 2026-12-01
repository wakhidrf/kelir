"use client";

import MuiBox from "@mui/material/Box";
import type { ListProps } from "../kelir-kit/kit-data-display-text";
import { css } from "../kelir-kit/kit-create-css";
import { useKelirMotion } from "../kelir-kit/kit-use-kelir-motion";
import { useStaggerMotion } from "../kelir-kit/kit-use-motion-stagger";

// Sealed semantic list (P2 STYLE.md 6): markers, spacing, and color belong to the kit.
// MUI basis (MuiBox = ul/ol + emotion + theme in tree) for multi-platform.
// No ...rest to DOM, no consumer style/sx/className passthrough.
export function List({
  items,
  ordered = false,
  id,
  "aria-label": ariaLabel,
}: ListProps) {
  const ref = useStaggerMotion<HTMLUListElement>(useKelirMotion());
  return (
    <MuiBox
      ref={ref}
      component={ordered ? "ol" : "ul"}
      id={id}
      aria-label={ariaLabel}
      sx={{
        margin: 0,
        paddingLeft: css.layout.space.lg,
        listStyleType: ordered ? "decimal" : "disc",
        color: css.colors.textPrimary,
        fontFamily: "inherit",
        fontSize: "var(--type-body, 1rem)",
        lineHeight: "var(--type-lineheight-body, 1.6)",
      }}
    >
      {items.map((item, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static items from content.
        <MuiBox
          component="li"
          key={`item-${index}`}
          sx={{ marginBottom: css.layout.space.xs }}
        >
          {item}
        </MuiBox>
      ))}
    </MuiBox>
  );
}
