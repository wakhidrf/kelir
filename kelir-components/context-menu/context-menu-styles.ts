import { css } from "../../kelir-kit/kit-create-css";

const convexShadow = css.shadows.convex;
const neumorphicBg = css.colors.surface;
const surfaceBlur = css.motion.blur.backdrop;

export const contextMenuPaperSx = {
  backgroundColor: neumorphicBg,
  borderRadius: css.radius.surface,
  boxShadow: convexShadow,
  border: `1px solid ${css.border.light}`,
  backdropFilter: surfaceBlur,
  WebkitBackdropFilter: surfaceBlur,
  fontFamily: "inherit",
  padding: css.layout.space.xs,
};
