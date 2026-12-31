import Box from "@mui/material/Box";
import MuiTypography from "@mui/material/Typography";
import type { TypographyProps } from "../../kelir-kit/kit-typography-props";
import {
  BRAND_FONT,
  MD_QUERY,
  MOBILE_QUERY,
  segmentStyle,
  styleFor,
} from "./typography-utils";
import { defaultElement, mappedVariant } from "./typography-variants";

export function Typography({
  children,
  variant = "body-md",
  variantMd,
  variantMobile,
  as,
  level,
  align = "start",
  tone,
  font = "text",
  truncate = false,
  breakAll = false,
  tracking = "normal",
  segments,
  id,
  "aria-label": ariaLabel,
}: TypographyProps) {
  const component = as ?? defaultElement[variant];
  const headingSemantics =
    level !== undefined &&
    (component === "p" || component === "span" || component === "div")
      ? { role: "heading" as const, "aria-level": level }
      : undefined;
  const responsiveVariant =
    variantMd !== undefined || variantMobile !== undefined;
  return (
    <MuiTypography
      component={component}
      variant={mappedVariant[variant]}
      id={id}
      aria-label={ariaLabel}
      {...headingSemantics}
      sx={{
        fontFamily: font === "brand" ? BRAND_FONT : "inherit",
        margin: 0,
        ...(responsiveVariant
          ? {
              ...styleFor(variant, tone, font),
              ...(variantMobile
                ? { [MOBILE_QUERY]: styleFor(variantMobile, tone, font) }
                : null),
              ...(variantMd
                ? { [MD_QUERY]: styleFor(variantMd, tone, font) }
                : null),
            }
          : styleFor(variant, tone, font)),
        textAlign: align,
        ...(truncate
          ? {
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }
          : null),
        ...(breakAll ? { wordBreak: "break-all" } : null),
        ...(tracking === "wide" ? { letterSpacing: "6px" } : null),
      }}
    >
      {segments
        ? segments
            .map((seg, index) => ({ id: `seg-${index}`, seg }))
            .map((entry) =>
              entry.seg.break ? (
                <br key={entry.id} />
              ) : (
                <Box
                  component="span"
                  key={entry.id}
                  sx={segmentStyle(entry.seg)}
                >
                  {entry.seg.text}
                </Box>
              ),
            )
        : children}
    </MuiTypography>
  );
}
