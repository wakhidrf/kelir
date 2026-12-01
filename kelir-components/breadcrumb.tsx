import Box from "@mui/material/Box";
import MuiBreadcrumbs from "@mui/material/Breadcrumbs";
import { css } from "../kelir-kit/kit-create-css";
import type { BreadcrumbProps } from "../kelir-kit/kit-navigation-menu";

export function Breadcrumb({
  items,
  id,
  "aria-label": ariaLabel,
}: BreadcrumbProps) {
  return (
    <MuiBreadcrumbs
      id={id}
      aria-label={ariaLabel ?? "Breadcrumb"}
      sx={{
        color: css.colors.textSecondary,
        fontFamily: "inherit",
        fontSize: "14px",
      }}
    >
      {items.map((item) => {
        const active = item.active ?? false;
        const label = (
          <Box
            component="span"
            sx={{
              color: active ? css.colors.textPrimary : css.colors.textSecondary,
              fontWeight: active ? 700 : 400,
              cursor: item.href && !active ? "pointer" : "default",
            }}
          >
            {item.label}
          </Box>
        );
        if (item.href && !active) {
          return (
            <Box
              component="a"
              key={item.href}
              href={item.href}
              sx={{ textDecoration: "none", color: "inherit" }}
            >
              {label}
            </Box>
          );
        }
        return (
          <Box component="span" key={item.label}>
            {label}
          </Box>
        );
      })}
    </MuiBreadcrumbs>
  );
}
