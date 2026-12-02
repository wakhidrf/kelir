import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import type { QuestionnaireQuestion } from "../../kelir-kit/kit-questionnaire";

// Questionnaire item heading (internal, P2 split §8): title + required /
// optional markers + description. Local props, no §5.
interface QuestionnaireItemHeaderProps {
  question: QuestionnaireQuestion;
}

const textPrimary = css.colors.textPrimary;
const textSecondary = css.colors.textSecondary;
const borderLight = css.border.light;
const primary = css.colors.primary;
const radiusControl = css.control.radius;
const spaceXs = css.layout.space.xs;
const spaceSm = css.layout.space.sm;
const typeH2 = css.typography.scale.h2;
const typeBody = css.typography.scale.body;

export function QuestionnaireItemHeader({
  question,
}: QuestionnaireItemHeaderProps) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: spaceSm }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: spaceXs,
          flexWrap: "wrap",
        }}
      >
        <Box
          component="h3"
          sx={{
            margin: 0,
            fontSize: typeH2,
            fontWeight: 700,
            color: textPrimary,
          }}
        >
          {question.title}
        </Box>
        {question.required && !question.skippable && (
          <Box component="span" sx={{ color: primary, fontSize: "14px" }}>
            *
          </Box>
        )}
        {question.skippable && (
          <Box
            component="span"
            sx={{
              fontSize: "11px",
              fontWeight: 600,
              color: textSecondary,
              border: `1px solid ${borderLight}`,
              borderRadius: radiusControl,
              padding: "2px 8px",
            }}
          >
            optional
          </Box>
        )}
      </Box>
      {question.description && (
        <Box
          component="p"
          sx={{
            margin: 0,
            fontSize: typeBody,
            color: textSecondary,
            lineHeight: 1.5,
          }}
        >
          {question.description}
        </Box>
      )}
    </Box>
  );
}
