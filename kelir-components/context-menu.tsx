"use client";

import Box from "@mui/material/Box";
import MuiMenu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import * as React from "react";
import type { ContextMenuProps } from "../kelir-kit/kit-navigation-menu";
import { css } from "../kelir-kit/kit-create-css";

const convexShadow = css.shadows.convex;
const neumorphicBg = css.colors.surface;
const surfaceBlur = css.motion.blur.backdrop;
const textPrimary = css.colors.textPrimary;
const textSecondary = css.colors.textSecondary;

export function ContextMenu({
  trigger,
  menuItems,
  truncate = false,
  maxWidth,
}: ContextMenuProps) {
  const [anchorPosition, setAnchorPosition] = React.useState<{
    top: number;
    left: number;
  } | null>(null);

  const open = anchorPosition !== null;

  function handleContextMenu(event: React.MouseEvent<HTMLElement>) {
    event.preventDefault();
    setAnchorPosition({ top: event.clientY, left: event.clientX });
  }

  return (
    <>
      {/* Kit-owned right-click area: TEXT trigger, event handled by the kit. */}
      <Box
        component="div"
        onContextMenu={handleContextMenu}
        title={truncate ? trigger : undefined}
        sx={{
          display: "inline-block",
          ...(truncate
            ? {
                maxWidth: maxWidth === undefined ? "100%" : `${maxWidth}px`,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }
            : null),
        }}
      >
        {trigger}
      </Box>
      <MuiMenu
        open={open}
        onClose={() => setAnchorPosition(null)}
        anchorReference="anchorPosition"
        anchorPosition={anchorPosition ?? undefined}
        slotProps={{
          paper: {
            style: {
              backgroundColor: neumorphicBg,
              borderRadius: css.radius.surface,
              boxShadow: convexShadow,
              border: `1px solid ${css.border.light}`,
              backdropFilter: surfaceBlur,
              WebkitBackdropFilter: surfaceBlur,
              fontFamily: "inherit",
              padding: css.layout.space.xs,
            },
          },
        }}
      >
        {menuItems.map((item) => (
          <MenuItem
            key={`context-menu-${item.label}`}
            onClick={() => {
              setAnchorPosition(null);
              item.onClick?.();
            }}
            sx={{
              color: textPrimary,
              fontSize: "14px",
              borderRadius: css.radius.button,
              gap: css.layout.space.sm,
            }}
          >
            {item.icon && (
              <Box component="span" sx={{ color: textSecondary, display: "inline-flex" }}>
                {item.icon}
              </Box>
            )}
            {item.label}
          </MenuItem>
        ))}
      </MuiMenu>
    </>
  );
}
