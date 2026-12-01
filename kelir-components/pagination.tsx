"use client";

import MuiPagination from "@mui/material/Pagination";
import { css } from "../kelir-kit/kit-create-css";
import type { PaginationProps } from "../kelir-kit/kit-data-display-data";
import { useKelirMotion } from "../kelir-kit/kit-use-kelir-motion";
import { useStaggerMotion } from "../kelir-kit/kit-use-motion-stagger";

export function Pagination({
  count,
  page,
  defaultPage,
  onChange,
  disabled,
  "aria-label": ariaLabel,
}: PaginationProps) {
  const ref = useStaggerMotion<HTMLUListElement>(
    useKelirMotion(),
    ".MuiPaginationItem-root",
  );
  return (
    <MuiPagination
      ref={ref}
      count={count}
      page={page}
      defaultPage={defaultPage}
      onChange={(_e, next) => onChange?.(next)}
      disabled={disabled}
      size="small"
      color="primary"
      aria-label={ariaLabel}
      sx={{
        color: css.colors.primary,
        maxWidth: "100%",
        overflowX: "auto",
        "& .MuiPagination-ul": {
          flexWrap: "nowrap",
          justifyContent: "center",
        },
        "& .MuiPaginationItem-root": {
          fontFamily: "inherit",
        },
      }}
    />
  );
}
