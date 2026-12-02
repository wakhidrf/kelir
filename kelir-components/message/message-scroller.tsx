"use client";

import Box from "@mui/material/Box";
import * as React from "react";
import { css } from "../../kelir-kit/kit-create-css";
import type { MessageScrollerProps } from "../../kelir-kit/kit-data-display-text";
import { scrollbarClass, scrollbarCss } from "../../kelir-kit/kit-scrollbar";

const textSecondary = css.colors.textSecondary;

export function MessageScroller({
  children,
  onLoadMore,
  hasMore,
  maxHeight = "300px",
}: MessageScrollerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = React.useCallback(() => {
    const el = containerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, []);

  React.useEffect(() => {
    scrollToBottom();
  }, [scrollToBottom]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el || !hasMore || !onLoadMore) return;
    if (el.scrollTop < 40) {
      onLoadMore();
    }
  };

  return (
    <Box
      ref={containerRef}
      className={scrollbarClass}
      onScroll={handleScroll}
      sx={{
        overflowY: "auto",
        maxHeight: maxHeight,
        fontFamily: "inherit",
        color: textSecondary,
      }}
    >
      <style>{scrollbarCss}</style>
      {children}
    </Box>
  );
}
