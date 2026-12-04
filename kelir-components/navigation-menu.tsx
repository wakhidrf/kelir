import Box from "@mui/material/Box";
import { css } from "../kelir-kit/kit-create-css";
import type { NavigationMenuProps } from "../kelir-kit/kit-navigation-menu";
import { textSecondary } from "../kelir-kit/kit-surface-tokens";

export function NavigationMenu({ items }: NavigationMenuProps) {
  return (
    <Box
      component="nav"
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: css.layout.space.xs,
        fontFamily: "inherit",
      }}
    >
      {items.map((item) => {
        const content = (
          <>
            <Box component="span">{item.label}</Box>
            {item.active && (
              <Box
                component="span"
                sx={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "999px",
                  backgroundColor: css.colors.primary,
                }}
              />
            )}
          </>
        );

        const itemSx = {
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: css.layout.space.sm,
          border: "none",
          background: "none",
          cursor: "pointer",
          textAlign: "left",
          padding: "10px 14px",
          borderRadius: css.radius.button,
          fontSize: "14px",
          fontWeight: 600,
          color: item.active ? css.on.primary : textSecondary,
          backgroundColor: item.active ? css.colors.primary : "transparent",
          boxShadow: item.active ? css.shadows.concave : "none",
          fontFamily: "inherit",
          transition: `all ${css.motion.duration.hover} ${css.motion.easing.curve}`,
        };

        if (item.href) {
          return (
            <Box
              component="a"
              key={item.label}
              href={item.href}
              // Zero-arg adapter: kit contract without events.
              onClick={() => item.onClick?.()}
              sx={{ ...itemSx, textDecoration: "none" }}
            >
              {content}
            </Box>
          );
        }

        return (
          <Box
            component="button"
            key={item.label}
            type="button"
            // Zero-arg adapter: kit contract without events.
            onClick={() => item.onClick?.()}
            sx={itemSx}
          >
            {content}
          </Box>
        );
      })}
    </Box>
  );
}
