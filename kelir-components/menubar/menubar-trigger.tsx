"use client";

import Box from "@mui/material/Box";
import type * as React from "react";
import { css } from "../../kelir-kit/kit-create-css";

interface MenubarTriggerProps {
  label: string;
  active: boolean;
  onClick: (event: React.MouseEvent<HTMLElement>) => void;
}

export function MenubarTrigger({
  label,
  active,
  onClick,
}: MenubarTriggerProps) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      sx={{
        border: "none",
        background: "none",
        cursor: "pointer",
        padding: `6px ${css.layout.space.md}`,
        borderRadius: css.radius.button,
        fontSize: "13px",
        fontWeight: 600,
        color: active ? css.on.primary : css.colors.textSecondary,
        backgroundColor: active ? css.colors.primary : "transparent",
        boxShadow: active ? css.shadows.concave : "none",
        fontFamily: "inherit",
      }}
    >
      {label}
    </Box>
  );
}
