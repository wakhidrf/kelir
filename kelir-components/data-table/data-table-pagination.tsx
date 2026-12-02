"use client";

import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";

const pageButtonSx = (disabled: boolean) => ({
  padding: "6px 14px",
  border: `1px solid ${css.border.light}`,
  borderRadius: css.radius.button,
  backgroundColor: css.colors.surface,
  color: css.colors.textPrimary,
  boxShadow: css.shadows.convex,
  cursor: disabled ? "not-allowed" : "pointer",
  opacity: disabled ? 0.5 : 1,
  fontFamily: "inherit",
  fontSize: "12px",
  fontWeight: 600,
  transition: `all ${css.motion.duration.hover} ${css.motion.easing.curve}`,
});

export function DataTablePagination({
  page,
  pageCount,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
}) {
  const safePage = Math.min(page, pageCount - 1);
  const isFirst = safePage === 0;
  const isLast = safePage >= pageCount - 1;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: `${css.layout.space.md} ${css.layout.space.lg}`,
        borderTop: `1px solid ${css.divider}`,
      }}
    >
      <Box
        component="span"
        sx={{ fontSize: "12px", color: css.colors.textSecondary }}
      >
        Page {safePage + 1} of {pageCount}
      </Box>
      <Box sx={{ display: "flex", gap: css.layout.space.sm }}>
        <Box
          component="button"
          type="button"
          disabled={isFirst}
          onClick={() => onPageChange(Math.max(0, safePage - 1))}
          sx={pageButtonSx(isFirst)}
        >
          Previous
        </Box>
        <Box
          component="button"
          type="button"
          disabled={isLast}
          onClick={() => onPageChange(Math.min(pageCount - 1, safePage + 1))}
          sx={pageButtonSx(isLast)}
        >
          Next
        </Box>
      </Box>
    </Box>
  );
}
