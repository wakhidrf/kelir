"use client";

import { css } from "../../kelir-kit/kit-create-css";
import type { KitSize } from "../../kelir-kit/kit-size";
import { getControlMetrics } from "../input/input-styles";

// Right gutter reserved for the dropdown icon. Block/inline padding come from
// the shared control metrics so Select matches Input of the same size (#139).
const iconGutter = (small: boolean) => (small ? "32px" : "36px");

export function getSelectSx(size: KitSize) {
  const { small, paddingBlock, paddingInline, fontSize } =
    getControlMetrics(size);
  return {
    "& .MuiSelect-select": {
      padding: `${paddingBlock} ${iconGutter(small)} ${paddingBlock} ${paddingInline}`,
      fontSize,
      lineHeight: 1.4375,
      color: css.colors.textPrimary,
      border: `1px solid ${css.border.light}`,
    },
    "& .MuiSelect-icon": {
      color: css.colors.textSecondary,
      right: css.layout.space.sm,
    },
    "&.Mui-focused": {
      borderColor: css.colors.primary,
      "& .MuiInputBase-root": {
        borderColor: css.colors.primary,
      },
    },
    "&:focus-visible": {
      outline: `${css.focusRing.width} solid ${css.focusRing.color}`,
      outlineOffset: css.focusRing.offset,
    },
  };
}

export function getMenuItemStyle() {
  return {
    color: css.colors.textPrimary,
    fontFamily: "inherit",
    fontSize: "14px",
    whiteSpace: "normal",
    wordBreak: "break-word" as const,
    overflowWrap: "anywhere" as const,
    lineHeight: 1.4,
  };
}

export function getMenuItemSx() {
  return {
    whiteSpace: "normal",
    "&.Mui-selected": {
      backgroundColor: css.colors.primary,
      color: css.on.primary,
    },
    "&.Mui-selected:hover": {
      backgroundColor: css.colors.primary,
      color: css.on.primary,
    },
    "&:hover": {
      backgroundColor: css.colors.primary,
      color: css.on.primary,
      opacity: 0.9,
    },
  };
}
