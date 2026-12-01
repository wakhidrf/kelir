import Box from "@mui/material/Box";
import { css } from "../kelir-kit/kit-create-css";
import type { ScrollAreaProps } from "../kelir-kit/kit-data-display-data";
import { scrollbarClass, scrollbarCss } from "../kelir-kit/kit-scrollbar";

const textPrimary = css.colors.textPrimary;

export function ScrollArea({ maxHeight, children }: ScrollAreaProps) {
  return (
    <Box
      className={scrollbarClass}
      sx={{
        maxHeight: maxHeight,
        overflowY: "auto",
        overflowX: "hidden",
        fontFamily: "inherit",
        color: textPrimary,
      }}
    >
      <style>{scrollbarCss}</style>
      {children}
    </Box>
  );
}
