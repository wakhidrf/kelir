"use client";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Box from "@mui/material/Box";
import * as React from "react";
import type { MenubarProps } from "../kelir-kit/kit-navigation-menu";
import { css } from "../kelir-kit/kit-create-css";

const textPrimary = css.colors.textPrimary;
const textSecondary = css.colors.textSecondary;

export function Menubar({ menus }: MenubarProps) {
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);

  const openMenu = (event: React.MouseEvent<HTMLElement>, index: number) => {
    setAnchorEl(event.currentTarget);
    setOpenIndex(index);
  };

  const closeMenu = () => {
    setAnchorEl(null);
    setOpenIndex(null);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: css.layout.space.xs,
        padding: "6px 10px",
        borderRadius: css.radius.surface,
        backgroundColor: css.colors.surface,
        boxShadow: css.shadows.convex,
        border: `1px solid ${css.border.light}`,
        fontFamily: "inherit",
      }}
    >
      {menus.map((menu, index) => (
        <React.Fragment key={menu.trigger}>
          <Box
            component="button"
            type="button"
            onClick={(e) =>
              openIndex === index ? closeMenu() : openMenu(e, index)
            }
            sx={{
              border: "none",
              background: "none",
              cursor: "pointer",
              padding: `6px ${css.layout.space.md}`,
              borderRadius: css.radius.button,
              fontSize: "13px",
              fontWeight: 600,
              color: openIndex === index ? css.on.primary : textSecondary,
              backgroundColor:
                openIndex === index ? css.colors.primary : "transparent",
              boxShadow: openIndex === index ? css.shadows.concave : "none",
              fontFamily: "inherit",
            }}
          >
            {menu.trigger}
          </Box>
          <Menu
            open={openIndex === index}
            anchorEl={anchorEl}
            onClose={closeMenu}
            slotProps={{
              list: { sx: { py: 1 } },
              paper: {
                sx: {
                  backgroundColor: css.colors.surface,
                  borderRadius: css.radius.surface,
                  boxShadow: css.shadows.convex,
                  border: `1px solid ${css.border.light}`,
                  backdropFilter: css.motion.blur.backdrop,
                  WebkitBackdropFilter: css.motion.blur.backdrop,
                  color: textPrimary,
                },
              },
            }}
          >
            {menu.items.map((item) => (
              <MenuItem
                key={item.label}
                onClick={() => {
                  item.onClick?.();
                  closeMenu();
                }}
                sx={{ fontFamily: "inherit", fontSize: "14px" }}
              >
                {item.label}
              </MenuItem>
            ))}
          </Menu>
        </React.Fragment>
      ))}
    </Box>
  );
}
