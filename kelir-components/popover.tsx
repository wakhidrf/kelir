"use client";

import Box from "@mui/material/Box";
import MuiPopover from "@mui/material/Popover";
import { useTheme } from "@mui/material/styles";
import * as React from "react";
import { css } from "../kelir-kit/kit-create-css";
import type { PopoverProps } from "../kelir-kit/kit-misc-overlay";

type TriggerElementProps = {
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
};

export function Popover({
  trigger,
  children,
  open: openProp,
  onClose,
  id,
  "aria-label": ariaLabel,
}: PopoverProps) {
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const [internalOpen, setInternalOpen] = React.useState(false);

  const open = openProp ?? internalOpen;
  const popoverZIndex = useTheme().zIndex.modal + 1;

  // Fully controlled: with no trigger click there is no anchor — anchor to the wrapper.
  React.useEffect(() => {
    if (openProp && wrapperRef.current) {
      setAnchorEl(wrapperRef.current);
    }
  }, [openProp]);

  const close = () => {
    if (openProp === undefined) setInternalOpen(false);
    onClose?.();
  };

  const triggerElement = React.isValidElement(trigger)
    ? (trigger as React.ReactElement<TriggerElementProps>)
    : undefined;

  const triggerNode = triggerElement
    ? React.cloneElement(triggerElement, {
        onClick: (event: React.MouseEvent<HTMLElement>) => {
          triggerElement.props.onClick?.(event);
          setAnchorEl(event.currentTarget);
          if (openProp === undefined) setInternalOpen((value) => !value);
        },
      })
    : trigger;

  return (
    <Box ref={wrapperRef} sx={{ display: "inline-block" }}>
      {triggerNode}
      <MuiPopover
        open={open}
        anchorEl={anchorEl}
        onClose={close}
        id={id}
        aria-label={ariaLabel}
        sx={{ zIndex: popoverZIndex }}
        slotProps={{
          paper: {
            sx: {
              backgroundColor: css.colors.surface,
              borderRadius: css.radius.surface,
              boxShadow: css.shadows.convex,
              border: `1px solid ${css.border.light}`,
              backdropFilter: css.motion.blur.backdrop,
              WebkitBackdropFilter: css.motion.blur.backdrop,
              color: css.colors.textPrimary,
              fontFamily: "inherit",
            },
          },
        }}
      >
        {children}
      </MuiPopover>
    </Box>
  );
}
