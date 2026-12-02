"use client";

import Box from "@mui/material/Box";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import * as React from "react";
import { css } from "../../kelir-kit/kit-create-css";
import type { MenubarProps } from "../../kelir-kit/kit-navigation-menu";
import { MenubarTrigger } from "./menubar-trigger";

const textPrimary = css.colors.textPrimary;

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
          <MenubarTrigger
            label={menu.trigger}
            active={openIndex === index}
            onClick={(e) =>
              openIndex === index ? closeMenu() : openMenu(e, index)
            }
          />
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
