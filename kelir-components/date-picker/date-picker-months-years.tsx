"use client";

import Box from "@mui/material/Box";
import type * as React from "react";
import { css } from "../../kelir-kit/kit-create-css";
import { MONTHS } from "./date-picker-constants";
import { getOptionButtonStyle } from "./date-picker-styles";

export function MonthsView({
  year,
  month,
  onSetMonthYear,
  setPickerMode,
}: {
  year: number;
  month: number;
  onSetMonthYear: (month: number, year: number) => void;
  setPickerMode: React.Dispatch<
    React.SetStateAction<"days" | "months" | "years">
  >;
}) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: css.layout.space.xs,
      }}
    >
      {MONTHS.map((name, index) => (
        <Box
          component="button"
          key={name}
          type="button"
          onClick={() => {
            onSetMonthYear(index, year);
            setPickerMode("days");
          }}
          style={getOptionButtonStyle(index === month)}
        >
          {name.slice(0, 3)}
        </Box>
      ))}
    </Box>
  );
}

export function YearsView({
  year,
  month,
  yearOptions,
  yearsListRef,
  onSetMonthYear,
  setPickerMode,
}: {
  year: number;
  month: number;
  yearOptions: number[];
  yearsListRef: React.RefObject<HTMLDivElement | null>;
  onSetMonthYear: (month: number, year: number) => void;
  setPickerMode: React.Dispatch<
    React.SetStateAction<"days" | "months" | "years">
  >;
}) {
  return (
    <Box
      ref={yearsListRef}
      sx={{
        maxHeight: "210px",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "2px",
      }}
    >
      {yearOptions.map((y) => (
        <Box
          component="button"
          key={y}
          type="button"
          data-selected={y === year}
          onClick={() => {
            onSetMonthYear(month, y);
            setPickerMode("days");
          }}
          style={getOptionButtonStyle(y === year)}
        >
          {y}
        </Box>
      ))}
    </Box>
  );
}
