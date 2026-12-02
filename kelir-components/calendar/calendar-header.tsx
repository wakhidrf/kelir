"use client";

import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import { MONTHS, navButtonStyles } from "./calendar-utils";

export function CalendarHeader({
  year,
  month,
  onPrev,
  onNext,
}: {
  year: number;
  month: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: css.layout.space.md,
      }}
    >
      <Box
        component="button"
        type="button"
        aria-label="Previous month"
        onClick={onPrev}
        sx={navButtonStyles}
      >
        ‹
      </Box>
      <Box sx={{ fontWeight: 700, fontSize: "14px" }}>
        {MONTHS[month]} {year}
      </Box>
      <Box
        component="button"
        type="button"
        aria-label="Next month"
        onClick={onNext}
        sx={navButtonStyles}
      >
        ›
      </Box>
    </Box>
  );
}
