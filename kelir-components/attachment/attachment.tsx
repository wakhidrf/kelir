import AttachFileIcon from "@mui/icons-material/AttachFile";
import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import type { AttachmentProps } from "../../kelir-kit/kit-misc-misc";
import { AttachmentFileInfo, AttachmentRemoveButton } from "./attachment-info";
import { AttachmentProgress, AttachmentStatus } from "./attachment-status";

const convexShadow = css.shadows.convex;
const concaveShadow = css.shadows.concave;
const neumorphicBg = css.colors.surface;
const textPrimary = css.colors.textPrimary;

export function Attachment({
  name,
  size,
  type,
  url,
  status = "idle",
  progress = 0,
  onRemove,
}: AttachmentProps) {
  const nameNode = url ? (
    <Box
      component="a"
      href={url}
      sx={{ textDecoration: "none", color: "inherit" }}
    >
      {name}
    </Box>
  ) : (
    name
  );

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: css.layout.space.md,
        backgroundColor: neumorphicBg,
        borderRadius: css.radius.card,
        boxShadow: convexShadow,
        border: `1px solid ${css.border.light}`,
        padding: `${css.layout.space.md} ${css.layout.space.lg}`,
        color: textPrimary,
        fontFamily: "inherit",
        fontSize: "14px",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "40px",
          height: "40px",
          flexShrink: 0,
          borderRadius: css.control.radius,
          backgroundColor: css.colors.primary,
          color: css.on.primary,
          boxShadow: concaveShadow,
        }}
      >
        <AttachFileIcon sx={{ fontSize: 20 }} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: css.layout.space.sm,
          }}
        >
          <Box
            component="span"
            sx={{
              fontWeight: 600,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {nameNode}
          </Box>
          {status !== "idle" && (
            <AttachmentStatus status={status} progress={progress} />
          )}
        </Box>
        <AttachmentFileInfo size={size} type={type} />
        {status === "uploading" && <AttachmentProgress progress={progress} />}
      </Box>
      {onRemove && <AttachmentRemoveButton name={name} onRemove={onRemove} />}
    </Box>
  );
}
