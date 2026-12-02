"use client";

import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import { WEEKDAYS } from "./date-picker-constants";
import { getDayButtonStyle } from "./date-picker-styles";

export function DaysView({
  cells,
  value,
  year,
  month,
  today,
  onSelectDay,
}: {
  cells: { key: string; day: number | null }[];
  value: Date | null;
  year: number;
  month: number;
  today: Date;
  onSelectDay: (day: number) => void;
}) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(7, 1fr)",
        gap: css.layout.space.xs,
      }}
    >
      {WEEKDAYS.map((weekday) => (
        <Box
          key={weekday}
          sx={{
            textAlign: "center",
            fontSize: "11px",
            color: css.colors.textSecondary,
            fontFamily: "inherit",
          }}
        >
          {weekday}
        </Box>
      ))}
      {cells.map((cell) => {
        const day = cell.day;
        return day === null ? (
          <Box key={cell.key} />
        ) : (
          <Box
            component="button"
            key={cell.key}
            type="button"
            onClick={() => onSelectDay(day)}
            style={getDayButtonStyle(day, value, year, month, today)}
          >
            {day}
          </Box>
        );
      })}
    </Box>
  );
}
