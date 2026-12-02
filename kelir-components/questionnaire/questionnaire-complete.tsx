import CheckIcon from "@mui/icons-material/Check";
import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import { Button } from "../button/button";

// Questionnaire complete screen (internal, P2 split §8): summary +
// restart button owned by the kit. Local props, no §5.
interface QuestionnaireCompleteProps {
  answeredCount: number;
  total: number;
  completedLabel?: string;
  onRestart: () => void;
}

const textPrimary = css.colors.textPrimary;
const textSecondary = css.colors.textSecondary;
const primary = css.colors.primary;
const onPrimary = css.on.primary;
const convex = css.shadows.convex;
const spaceMd = css.layout.space.md;
const typeH2 = css.typography.scale.h2;
const typeBody = css.typography.scale.body;

export function QuestionnaireComplete({
  answeredCount,
  total,
  completedLabel,
  onRestart,
}: QuestionnaireCompleteProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: spaceMd,
        alignItems: "center",
        textAlign: "center",
      }}
    >
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          backgroundColor: primary,
          color: onPrimary,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: convex,
        }}
      >
        <CheckIcon sx={{ fontSize: 28 }} />
      </Box>
      <Box
        sx={{
          fontSize: typeH2,
          fontWeight: 700,
          color: textPrimary,
        }}
      >
        {completedLabel ?? "Thank you!"}
      </Box>
      <Box sx={{ fontSize: typeBody, color: textSecondary }}>
        {answeredCount} of {total} questions answered.
      </Box>
      <Button variant="ghost" onClick={onRestart}>
        Restart
      </Button>
    </Box>
  );
}
