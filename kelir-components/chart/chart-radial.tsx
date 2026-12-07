import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import { textPrimary } from "./chart-styles";

export function RadialChart({ value, max }: { value: number; max: number }) {
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  const r = 60;
  const c = 2 * Math.PI * r;
  const dash = c * pct;
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: 180,
      }}
    >
      <svg width={160} height={160} viewBox="0 0 160 160">
        <title>Radial gauge</title>
        <circle
          cx={80}
          cy={80}
          r={r}
          fill="none"
          stroke={css.border.light}
          strokeWidth={12}
        />
        <circle
          cx={80}
          cy={80}
          r={r}
          fill="none"
          stroke={css.colors.primary}
          strokeWidth={12}
          strokeDasharray={`${dash} ${c}`}
          strokeLinecap="round"
          transform="rotate(-90 80 80)"
        />
        <text
          x={80}
          y={80}
          textAnchor="middle"
          dominantBaseline="central"
          fill={textPrimary}
          fontSize={20}
          fontWeight={700}
          fontFamily="inherit"
        >
          {Math.round(pct * 100)}%
        </text>
      </svg>
    </Box>
  );
}
