import Box from "@mui/material/Box";
import FormControlLabel from "@mui/material/FormControlLabel";
import MuiRadio from "@mui/material/Radio";
import MuiRadioGroup from "@mui/material/RadioGroup";
import type { RadioGroupProps } from "../kelir-kit/kit-forms-select";
import { css } from "../kelir-kit/kit-create-css";

const textPrimary = css.colors.textPrimary;
const textSecondary = css.colors.textSecondary;

// Sealed single choice (Gel.2 STYLE.md §6): MUI base; `onChange` semantics
// (string); option label/value owned by the kit. No ...rest, no consumer style.
export function RadioGroup({
  options,
  value,
  defaultValue,
  onChange,
  disabled = false,
  id,
  "aria-label": ariaLabel,
}: RadioGroupProps) {
  return (
    <MuiRadioGroup
      value={value}
      defaultValue={defaultValue}
      onChange={(e) => onChange?.(e.target.value)}
      id={id}
      aria-label={ariaLabel}
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: css.layout.space.sm,
        fontFamily: "inherit",
      }}
    >
      {options.map((option) => (
        <FormControlLabel
          key={option.value}
          value={option.value}
          disabled={disabled}
          control={
            <MuiRadio
              sx={{
                color: textSecondary,
                "&.Mui-checked": {
                  color: css.colors.textPrimary,
                },
                "&.Mui-checked:hover": {
                  color: css.colors.textPrimary,
                },
              }}
            />
          }
          label={
            <Box
              component="span"
              sx={{
                color: textPrimary,
                fontSize: "14px",
                fontFamily: "inherit",
              }}
            >
              {option.label}
            </Box>
          }
          sx={{ marginRight: 0 }}
        />
      ))}
    </MuiRadioGroup>
  );
}
