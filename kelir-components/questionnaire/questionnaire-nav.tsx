import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import { Button } from "../button/button";

// Questionnaire navigation (internal, P2 split §8): back/skip/
// next-submit buttons owned by the kit. Local props, no §5.
interface QuestionnaireNavProps {
  backLabel: string;
  skipLabel: string;
  nextLabel: string;
  submitLabel: string;
  canGoBack: boolean;
  canSkip: boolean;
  canProceed: boolean;
  isLast: boolean;
  onBack: () => void;
  onSkip: () => void;
  onNext: () => void;
}

export function QuestionnaireNav({
  backLabel,
  skipLabel,
  nextLabel,
  submitLabel,
  canGoBack,
  canSkip,
  canProceed,
  isLast,
  onBack,
  onSkip,
  onNext,
}: QuestionnaireNavProps) {
  const gap = css.layout.space.sm;
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap,
        flexWrap: "wrap",
      }}
    >
      <Box>
        {canGoBack && (
          <Button variant="ghost" onClick={onBack}>
            {backLabel}
          </Button>
        )}
      </Box>
      <Box sx={{ display: "flex", gap, flexWrap: "wrap" }}>
        {canSkip && (
          <Button variant="ghost" onClick={onSkip}>
            {skipLabel}
          </Button>
        )}
        <Button variant="primary" disabled={!canProceed} onClick={onNext}>
          {isLast ? submitLabel : nextLabel}
        </Button>
      </Box>
    </Box>
  );
}
