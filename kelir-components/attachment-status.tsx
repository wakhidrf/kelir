import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlined";
import Box from "@mui/material/Box";
import type * as React from "react";
import { css } from "../kelir-kit/kit-create-css";

const textPrimary = css.colors.textPrimary;
const textSecondary = css.colors.textSecondary;

export const statusStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: css.layout.space.xs,
  fontSize: "11px",
  fontWeight: 600,
  flexShrink: 0,
};

export function AttachmentStatus({ status, progress }: {
  status: "idle" | "uploading" | "success" | "error";
  progress: number;
}) {
  const safeProgress = Math.min(100, Math.max(0, progress));

  if (status === "uploading") {
    return (
      <Box component="span" sx={{ ...statusStyle, color: textSecondary }}>
        Uploading {safeProgress}%
      </Box>
    );
  }
  if (status === "success") {
    return (
      <Box component="span" sx={{ ...statusStyle, color: textPrimary }}>
        <CheckCircleIcon sx={{ fontSize: 14 }} /> Saved
      </Box>
    );
  }
  if (status === "error") {
    return (
      <Box component="span" sx={{ ...statusStyle, color: css.destructive }}>
        <ErrorOutlineIcon sx={{ fontSize: 14 }} /> Failed
      </Box>
    );
  }
  return null;
}

export function AttachmentProgress({ progress }: { progress: number }) {
  const safeProgress = Math.min(100, Math.max(0, progress));
  return (
    <Box
      sx={{
        marginTop: css.layout.space.sm,
        height: "6px",
        borderRadius: "999px",
        backgroundColor: css.track,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          height: "100%",
          width: `${safeProgress}%`,
          borderRadius: "999px",
          backgroundColor: css.colors.primary,
          transition: `width ${css.motion.duration.hover} ${css.motion.easing.curve}`,
        }}
      />
    </Box>
  );
}