import MuiBox from "@mui/material/Box";
import type { StackProps } from "../../kelir-kit/kit-layout";
import { gaps, MD_QUERY, minHeightValue } from "./stack-tokens";

// Sealed layout primitive (P1b STYLE.md): arrangement + spacing + alignment from
// css.layout tokens. `align`/`justify` closed union of logical values
// (RTL-correct); default stretch/start = legacy behavior (zero visual change).
// `wrap?` = kit-owned flex-wrap (default `false`, property fully omitted
// when off). `directionMd?` = direction at width >= 768px (the
// heroCollapse token); without = `direction` applies at all widths (legacy behavior).
// `minHeight?` = minimum height from the space token scale or `screen`
// (= 100dvh) for one-screen hero/interstitial (provides fixed space
// for async/third-party content; default no height). `reverseMd?` =
// reverse child order at width >= 768px (heroCollapse token; base direction
// `gapMd?` = gap at width >= 768px (heroCollapse token); without =
// `gap` applies at all widths (legacy behavior).
// `directionMd ?? direction`, default `false`). No color/border/shadow/font.
// MUI base (MuiBox = div + emotion + theme in the tree) for multi-platform;
// visuals owned by the kit. No ...rest to the DOM and no style passthrough —
// outside the contract = violation.
export function Stack({
  children,
  gap = "md",
  direction = "column",
  directionMd,
  gapMd,
  reverseMd = false,
  minHeight,
  align = "stretch",
  justify = "start",
  wrap = false,
  id,
  "aria-label": ariaLabel,
}: StackProps) {
  const responsiveDirection = directionMd !== undefined || reverseMd;
  const responsiveGap = gapMd !== undefined;

  const mdDirection = reverseMd
    ? `${directionMd ?? direction}-reverse`
    : directionMd;
  return (
    <MuiBox
      id={id}
      aria-label={ariaLabel}
      sx={{
        display: "flex",
        ...(responsiveDirection
          ? {
              flexDirection: direction,
              [MD_QUERY]: {
                flexDirection: mdDirection,
                ...(responsiveGap ? { gap: gaps[gapMd] } : null),
              },
            }
          : {
              flexDirection: direction,
              ...(responsiveGap
                ? { [MD_QUERY]: { gap: gaps[gapMd] } }
                : { gap: gaps[gap] }),
            }),
        alignItems: align,
        justifyContent: justify,
        ...(minHeight ? { minHeight: minHeightValue(minHeight) } : null),
        ...(wrap ? { flexWrap: "wrap" } : null),
      }}
    >
      {children}
    </MuiBox>
  );
}
