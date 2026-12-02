import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import { carouselDotStyle, carouselNavButtonStyle } from "./carousel-styles";

// Carousel navigation (internal): previous/next buttons over the slides.
interface CarouselNavProps {
  index: number;
  onGoTo: (target: number) => void;
}

export function CarouselNav({ index, onGoTo }: CarouselNavProps) {
  return (
    <>
      <Box
        component="button"
        type="button"
        aria-label="Previous slide"
        onClick={() => onGoTo(index - 1)}
        sx={{ ...carouselNavButtonStyle, left: "8px" }}
      >
        ‹
      </Box>
      <Box
        component="button"
        type="button"
        aria-label="Next slide"
        onClick={() => onGoTo(index + 1)}
        sx={{ ...carouselNavButtonStyle, right: "8px", left: "auto" }}
      >
        ›
      </Box>
    </>
  );
}

// Carousel pagination (internal): one dot per slide, active dot elongated.
interface CarouselDotsProps {
  index: number;
  count: number;
  onSelect: (index: number) => void;
}

export function CarouselDots({ index, count, onSelect }: CarouselDotsProps) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        gap: css.layout.space.sm,
        marginTop: css.layout.space.md,
      }}
    >
      {Array.from({ length: count }, (_, slideIndex) => ({
        id: `dot-${slideIndex}`,
        slideIndex,
      })).map(({ id, slideIndex }) => (
        <Box
          key={id}
          component="button"
          type="button"
          aria-label={`Go to slide ${slideIndex + 1}`}
          onClick={() => onSelect(slideIndex)}
          sx={carouselDotStyle(slideIndex === index)}
        />
      ))}
    </Box>
  );
}
