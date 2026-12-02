import MuiAutocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import MuiInputBase from "@mui/material/InputBase";
import { css } from "../kelir-kit/kit-create-css";
import type { ComboboxProps } from "../kelir-kit/kit-forms-select";
import { getInputStyle, inputRootSx } from "./input/input-styles";
import { Label } from "./label";

const convexShadow = css.shadows.convex;
const neumorphicBg = css.colors.surface;
const surfaceBlur = css.motion.blur.backdrop;
const textPrimary = css.colors.textPrimary;
const textSecondary = css.colors.textSecondary;

export function Combobox({
  options,
  value,
  defaultValue,
  onChange,
  label,
  placeholder,
  disabled,
}: ComboboxProps) {
  return (
    <MuiAutocomplete<string, false, false, false>
      options={options}
      value={value ?? null}
      defaultValue={defaultValue ?? undefined}
      // Semantic adapter: MUI passes (event, value); kit contract is value only.
      onChange={onChange ? (_e, next) => onChange(next) : undefined}
      disabled={disabled}
      renderInput={(params) => {
        const { ref, ...inputRootProps } = params.slotProps.input;
        return (
          <Box sx={{ position: "relative", width: "100%" }}>
            {label && <Label htmlFor={params.id}>{label}</Label>}
            {/* Internal composite: render MuiInputBase directly (not the sealed
            Input) because Autocomplete REQUIRES wiring MUI's ref/inputProps/
            adornment to the input element. Visuals still owned by the kit via
            the internal getInputStyle/inputRootSx helpers - not consumer style. */}
            <MuiInputBase
              inputRef={ref}
              inputProps={params.slotProps.htmlInput}
              placeholder={placeholder}
              fullWidth
              {...inputRootProps}
              style={getInputStyle("md")}
              sx={inputRootSx}
            />
          </Box>
        );
      }}
      sx={{
        width: "100%",
        "& .MuiAutocomplete-paper": {
          backgroundColor: neumorphicBg,
          borderRadius: css.radius.surface,
          boxShadow: convexShadow,
          border: `1px solid ${css.border.light}`,
          backdropFilter: surfaceBlur,
          WebkitBackdropFilter: surfaceBlur,
          marginTop: css.layout.space.sm,
        },
        "& .MuiAutocomplete-listbox": {
          padding: css.layout.space.xs,
        },
        "& .MuiAutocomplete-option": {
          borderRadius: css.radius.button,
          color: textPrimary,
          fontFamily: "inherit",
          fontSize: "14px",
          padding: `${css.layout.space.sm} ${css.layout.space.md}`,
        },
        "& .MuiAutocomplete-option.Mui-focused": {
          backgroundColor: css.track,
        },
        "& .MuiAutocomplete-option[aria-selected='true']": {
          backgroundColor: css.colors.primary,
          color: css.on.primary,
        },
        "& .MuiAutocomplete-popupIndicator": {
          color: textSecondary,
        },
        "& .MuiAutocomplete-clearIndicator": {
          color: textSecondary,
        },
      }}
    />
  );
}
