"use client";

import Box from "@mui/material/Box";
import * as React from "react";
import { css } from "../../kelir-kit/kit-create-css";
import type { CarouselProps } from "../../kelir-kit/kit-data-display-data";
import { CarouselDots, CarouselNav } from "./carousel-controls";

const convexShadow = css.shadows.convex;
const neumorphicBg = css.colors.surface;
const textPrimary = css.colors.textPrimary;

export function Carousel<TItem extends React.ReactNode = React.ReactNode>({
  items,
  autoPlay = false,
  interval = 3000,
}: CarouselProps<TItem>) {
  const [index, setIndex] = React.useState(0);
  const count = items.length;
  const slides = items.map((item, slideIndex) => ({ item, slideIndex }));

  React.useEffect(() => {
    if (!autoPlay || count < 2) return undefined;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, interval);
    return () => clearInterval(timer);
  }, [autoPlay, count, interval]);

  if (count === 0) return null;

  const goTo = (target: number) => setIndex(((target % count) + count) % count);

  return (
    <Box
      sx={{
        backgroundColor: neumorphicBg,
        borderRadius: css.radius.card,
        boxShadow: convexShadow,
        border: `1px solid ${css.border.light}`,
        padding: css.layout.space.lg,
        color: textPrimary,
        fontFamily: "inherit",
      }}
    >
      <Box sx={{ position: "relative" }}>
        {slides.map(({ item, slideIndex }) => (
          <Box
            key={`slide-${slideIndex}`}
            sx={{
              display: slideIndex === index ? "block" : "none",
            }}
          >
            {item}
          </Box>
        ))}
        <CarouselNav index={index} onGoTo={goTo} />
      </Box>
      {count > 1 && (
        <CarouselDots index={index} count={count} onSelect={setIndex} />
      )}
    </Box>
  );
}
