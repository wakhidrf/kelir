import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import type { ChartProps } from "../../kelir-kit/kit-data-display-data";
import { BarChart } from "./chart-bar";
import { ChartLegend } from "./chart-legend";
import { LineChart } from "./chart-line";
import { RadialChart } from "./chart-radial";
import { convexShadow, neumorphicBg, textPrimary } from "./chart-styles";
import { getSeriesLabel, getValue } from "./chart-utils";

type ChartRow = Record<string, unknown>;

export function Chart<TDatum extends object = ChartRow>({
  data,
  categories,
  dataKey,
  type = "bar",
  title,
}: ChartProps<TDatum>) {
  const rows = data as ChartRow[];
  const first = rows[0] ?? {};
  const categoriesAreSeries =
    categories.length > 0 &&
    categories.every((c) => typeof first[c] === "number");

  const seriesKeys = categoriesAreSeries ? categories : [dataKey];
  const labels = rows.map((row, i) =>
    categoriesAreSeries
      ? getSeriesLabel(row, dataKey, "", i)
      : (categories[i] ?? String(i)),
  );
  const allValues = rows.flatMap((row) =>
    seriesKeys.map((key) => getValue(row, key)),
  );
  const maxValue = Math.max(1, ...allValues);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: css.layout.space.md,
        backgroundColor: neumorphicBg,
        borderRadius: css.radius.card,
        boxShadow: convexShadow,
        border: `1px solid ${css.border.light}`,
        padding: css.layout.space.lg,
        color: textPrimary,
        fontFamily: "inherit",
      }}
    >
      {title && (
        <Box
          sx={{
            fontWeight: 700,
            color: textPrimary,
            marginBottom: css.layout.space.sm,
            fontFamily: "inherit",
          }}
        >
          {title}
        </Box>
      )}
      <Box sx={{ position: "relative", height: 180 }}>
        {type === "radial" ? (
          <RadialChart value={allValues[0] ?? 0} max={maxValue} />
        ) : type === "bar" ? (
          <BarChart
            rows={rows}
            seriesKeys={seriesKeys}
            labels={labels}
            maxValue={maxValue}
          />
        ) : (
          <LineChart
            rows={rows}
            seriesKeys={seriesKeys}
            maxValue={maxValue}
            type={type}
          />
        )}
      </Box>
      <ChartLegend labels={labels} />
    </Box>
  );
}
