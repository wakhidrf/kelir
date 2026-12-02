import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";

const textPrimary = css.colors.textPrimary;

export function CalendarContainer({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        backgroundColor: css.colors.surface,
        borderRadius: css.radius.card,
        boxShadow: css.shadows.convex,
        border: `1px solid ${css.border.light}`,
        padding: css.layout.space.lg,
        color: textPrimary,
        fontFamily: "inherit",
      }}
    >
      {children}
    </Box>
  );
}
