"use client";

import Box from "@mui/material/Box";
import type { TruncatedTextProps } from "../kelir-kit/kit-data-display-text";

export function TruncatedText({
  text,
  maxWidth,
  id,
  "aria-label": ariaLabel,
}: TruncatedTextProps) {
  return (
    <Box
      component="span"
      id={id}
      aria-label={ariaLabel}
      title={text}
      sx={{
        display: "block",
        maxWidth: maxWidth === undefined ? "100%" : `${maxWidth}px`,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      {text}
    </Box>
  );
}
