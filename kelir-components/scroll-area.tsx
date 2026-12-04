import Box from "@mui/material/Box";
import type { ScrollAreaProps } from "../kelir-kit/kit-data-display-data";
import { scrollbarClass, scrollbarCss } from "../kelir-kit/kit-scrollbar";
import { textPrimary } from "../kelir-kit/kit-surface-tokens";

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
