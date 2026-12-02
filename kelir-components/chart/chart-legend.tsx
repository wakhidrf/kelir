import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";

const textSecondary = css.colors.textSecondary;

export function ChartLegend({ labels }: { labels: unknown[] }) {
  return (
    <Box sx={{ display: "flex", gap: css.layout.space.sm }}>
      {labels.map((label) => (
        <Box
          key={`label-${String(label)}`}
          sx={{
            flex: 1,
            textAlign: "center",
            fontSize: "11px",
            color: textSecondary,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {String(label)}
        </Box>
      ))}
    </Box>
  );
}
