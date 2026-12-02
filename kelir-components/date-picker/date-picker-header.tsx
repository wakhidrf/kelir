"use client";

import Box from "@mui/material/Box";
import type * as React from "react";
import { MONTHS } from "./date-picker-constants";
import { getModeButtonStyle, getNavButtonStyle } from "./date-picker-styles";

export function CalendarHeader({
  setPickerMode,
  year,
  month,
  onChangeMonth,
}: {
  pickerMode: "days" | "months" | "years";
  setPickerMode: React.Dispatch<
    React.SetStateAction<"days" | "months" | "years">
  >;
  year: number;
  month: number;
  onChangeMonth: (delta: number) => void;
}) {
  const modeButtonStyle = getModeButtonStyle();
  const navButtonStyle = getNavButtonStyle();

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "10px",
      }}
    >
      <Box
        component="button"
        type="button"
        aria-label="Previous month"
        onClick={() => onChangeMonth(-1)}
        style={navButtonStyle}
      >
        ‹
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: "2px" }}>
        <Box
          component="button"
          type="button"
          aria-label="Choose month"
          onClick={() =>
            setPickerMode((m) => (m === "months" ? "days" : "months"))
          }
          style={modeButtonStyle}
        >
          {MONTHS[month]} ▾
        </Box>
        <Box
          component="button"
          type="button"
          aria-label="Choose year"
          onClick={() =>
            setPickerMode((m) => (m === "years" ? "days" : "years"))
          }
          style={modeButtonStyle}
        >
          {year} ▾
        </Box>
      </Box>
      <Box
        component="button"
        type="button"
        aria-label="Next month"
        onClick={() => onChangeMonth(1)}
        style={navButtonStyle}
      >
        ›
      </Box>
    </Box>
  );
}
