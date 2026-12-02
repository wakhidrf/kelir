"use client";

import { css } from "../../kelir-kit/kit-create-css";
import { menuScrollbarSx, scrollbarClass } from "./select-menu-styles";

const convexShadow = css.shadows.convex;
const neumorphicBg = css.colors.surface;
const surfaceBlur = css.motion.blur.backdrop;

export function getMenuSlotProps(menuWidth: number | undefined) {
  return {
    disableScrollLock: true,
    slotProps: {
      paper: {
        className: scrollbarClass,
        sx: menuScrollbarSx,
        style: {
          backgroundColor: neumorphicBg,
          borderRadius: css.radius.surface,
          boxShadow: convexShadow,
          border: `1px solid ${css.border.light}`,
          backdropFilter: surfaceBlur,
          WebkitBackdropFilter: surfaceBlur,
          marginTop: css.layout.space.sm,
          width: menuWidth ? `${menuWidth}px` : undefined,
          maxHeight: "min(60vh, 360px)",
          overflowY: "auto" as const,
        },
      },
      list: {
        className: scrollbarClass,
        sx: menuScrollbarSx,
        style: { width: "100%" },
      },
    },
  };
}
