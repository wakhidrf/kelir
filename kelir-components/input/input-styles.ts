import type * as React from "react";
import { css } from "../../kelir-kit/kit-create-css";
import type { KitSize } from "../../kelir-kit/kit-size";

const concaveShadow = css.shadows.concave;
const neumorphicBg = css.colors.surface;
const surfaceBlur = css.motion.blur.backdrop;
const textPrimary = css.colors.textPrimary;

export function getControlMetrics(size: KitSize) {
  const small = size === "xs" || size === "sm";
  return {
    small,
    paddingBlock: small ? css.layout.space.xs : css.layout.space.sm,
    paddingInline: small ? css.layout.space.md : css.layout.space.lg,
    fontSize: small ? "13px" : "14px",
  };
}

export function getControlSurfaceStyle(size: KitSize): React.CSSProperties {
  return {
    backgroundColor: neumorphicBg,
    borderRadius: css.control.radius,
    boxShadow: concaveShadow,
    border: `1px solid ${css.border.light}`,
    backdropFilter: surfaceBlur,
    WebkitBackdropFilter: surfaceBlur,
    color: textPrimary,
    fontFamily: "inherit",
    fontSize: getControlMetrics(size).fontSize,
    transition: `all ${css.motion.duration.hover} ${css.motion.easing.curve}`,
  };
}

export function getInputStyle(size: KitSize): React.CSSProperties {
  const { paddingBlock, paddingInline } = getControlMetrics(size);
  return {
    ...getControlSurfaceStyle(size),
    padding: `${paddingBlock} ${paddingInline}`,
  };
}

export const inputRootSx = {
  "& .MuiInputBase-input": { padding: 0 },
  "&.Mui-focused": { borderColor: css.colors.primary },
  "&:focus-visible": {
    outline: `${css.focusRing.width} solid ${css.focusRing.color}`,
    outlineOffset: css.focusRing.offset,
  },
};
