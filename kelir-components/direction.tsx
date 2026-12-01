import Box from "@mui/material/Box";
import type { DirectionProps } from "../kelir-kit/kit-layout";

// Direction sealed (Gel.3c-6 STYLE.md §6): dir MEANING; inherited visuals owned by the kit.
export function Direction({ dir, children }: DirectionProps) {
  return (
    <Box
      component="div"
      dir={dir}
      sx={{ direction: dir, fontFamily: "inherit" }}
    >
      {children}
    </Box>
  );
}
