"use client";

import Box from "@mui/material/Box";
import MuiTable from "@mui/material/Table";
import type * as React from "react";
import { css } from "../../kelir-kit/kit-create-css";

const textPrimary = css.colors.textPrimary;

export function TableContainer({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <Box
      sx={{
        backgroundColor: css.colors.surface,
        borderRadius: css.radius.card,
        boxShadow: css.shadows.convex,
        border: `1px solid ${css.border.light}`,
        overflow: "hidden",
        fontFamily: "inherit",
      }}
    >
      {title && (
        <Box
          sx={{
            fontWeight: 700,
            color: textPrimary,
            padding: `${css.layout.space.md} ${css.layout.space.md} 0`,
            marginBottom: css.layout.space.sm,
            fontFamily: "inherit",
          }}
        >
          {title}
        </Box>
      )}
      <MuiTable>{children}</MuiTable>
    </Box>
  );
}
