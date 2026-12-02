"use client";

import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import MuiMenu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import * as React from "react";
import { css } from "../../kelir-kit/kit-create-css";
import type { DropdownMenuProps } from "../../kelir-kit/kit-navigation-menu";
import { DropdownMenuTrigger } from "./dropdown-menu-trigger";

const convexShadow = css.shadows.convex;
const neumorphicBg = css.colors.surface;
const surfaceBlur = css.motion.blur.backdrop;
const textPrimary = css.colors.textPrimary;
const textSecondary = css.colors.textSecondary;

export function DropdownMenu({
  trigger,
  triggerVariant = "text",
  items,
  truncate = false,
  maxWidth,
}: DropdownMenuProps) {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  function handleTriggerClick(event: React.MouseEvent<HTMLElement>) {
    setAnchorEl(event.currentTarget);
  }

  return (
    <>
      <DropdownMenuTrigger
        trigger={trigger}
        triggerVariant={triggerVariant}
        truncate={truncate}
        maxWidth={maxWidth}
        onClick={handleTriggerClick}
      />
      <MuiMenu
        open={open}
        onClose={() => setAnchorEl(null)}
        anchorEl={anchorEl}
        slotProps={{
          paper: {
            sx: {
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
        {items.map((item) => (
          <React.Fragment key={`dropdown-${item.label}`}>
            {item.divider && (
              <Divider
                sx={{
                  backgroundColor: css.divider,
                  margin: `${css.layout.space.xs} 0`,
                }}
              />
            )}
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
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
                <Box
                  component="span"
                  sx={{ color: textSecondary, display: "inline-flex" }}
                >
                  {item.icon}
                </Box>
              )}
              {item.label}
            </MenuItem>
          </React.Fragment>
        ))}
      </MuiMenu>
    </>
  );
}
