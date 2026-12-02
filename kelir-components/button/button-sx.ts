import type { ButtonProps } from "../../kelir-kit/kit-actions";
import { css } from "../../kelir-kit/kit-create-css";
import { concaveShadow, neumorphicBg, textPrimary } from "./button-styles";

export function getButtonSx(
  variant: ButtonProps["variant"],
  size: ButtonProps["size"],
) {
  const isPrimary = variant === "primary";
  const isSecondary = variant === "secondary";
  const isDestructive = variant === "destructive";
  const isOutline = variant === "outline";
  const isGhost = variant === "ghost";
  return {
    ...(size === "md"
      ? null
      : {
          "& .MuiSvgIcon-root": {
            fontSize: size === "xs" ? 14 : size === "sm" ? 18 : 28,
          },
        }),
    "&:hover": {
      backgroundColor:
        isOutline || isGhost
          ? css.track
          : isPrimary
            ? css.control.background
            : isSecondary
              ? css.colors.secondary
              : isDestructive
                ? css.destructive
                : neumorphicBg,
      color: isOutline || isGhost ? textPrimary : undefined,
      borderColor: isOutline ? css.border.medium : undefined,
      filter: isOutline || isGhost ? "none" : "brightness(0.92)",
      transform: "translateY(-1px)",
    },
    "&:active": {
      boxShadow: isOutline || isGhost ? "none" : concaveShadow,
      transform: "translateY(1px)",
    },
    "&.Mui-focusVisible": {
      outline: `${css.focusRing.width} solid ${css.focusRing.color}`,
      outlineOffset: css.focusRing.offset,
    },
    "&.Mui-disabled": {
      backgroundColor: css.track,
      color: css.colors.textSecondary,
      opacity: 1,
    },
  };
}
