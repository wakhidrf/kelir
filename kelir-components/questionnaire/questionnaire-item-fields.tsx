import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import type { QuestionnaireQuestion } from "../../kelir-kit/kit-questionnaire";
import { Checkbox } from "../checkbox";
import { RadioGroup } from "../radio-group";
import { Textarea } from "../textarea";
import type { AnswerValue } from "./questionnaire-model";

// Questionnaire item inputs (internal, P2 split §8): one control per
// question type (single/multiple/freeform). Local props, no §5.
interface QuestionnaireItemFieldsProps {
  question: QuestionnaireQuestion;
  answer: AnswerValue | undefined;
  onAnswer: (next: AnswerValue) => void;
}

const spaceSm = css.layout.space.sm;

export function QuestionnaireItemFields({
  question,
  answer,
  onAnswer,
}: QuestionnaireItemFieldsProps) {
  return (
    <Box>
      {question.type === "single" && (
        <RadioGroup
          value={(typeof answer === "string" ? answer : "") as string}
          onChange={(v: string) => onAnswer(v)}
          options={question.options ?? []}
        />
      )}
      {question.type === "multiple" && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: spaceSm,
          }}
        >
          {(question.options ?? []).map((option) => {
            const selected = Array.isArray(answer) ? answer : [];
            return (
              <Checkbox
                key={option.value}
                label={option.label}
                checked={selected.includes(option.value)}
                onChange={(checked: boolean) => {
                  onAnswer(
                    checked
                      ? [...selected, option.value]
                      : selected.filter((v) => v !== option.value),
                  );
                }}
              />
            );
          })}
        </Box>
      )}
      {question.type === "freeform" && (
        <Textarea
          placeholder={question.placeholder}
          value={(typeof answer === "string" ? answer : "") as string}
          onChange={(value) => onAnswer(value)}
          // Kit-owned a11y: the question title is the textarea's accessible name.
          aria-label={question.title}
        />
      )}
    </Box>
  );
}
