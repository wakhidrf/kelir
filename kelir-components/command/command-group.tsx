import Box from "@mui/material/Box";
import { css } from "../../kelir-kit/kit-create-css";
import type { CommandGroup } from "../../kelir-kit/kit-navigation-chrome";

const textPrimary = css.colors.textPrimary;
const textSecondary = css.colors.textSecondary;

// Command group list (internal): heading + selectable items owned by the kit.
interface CommandGroupItemsProps {
  group: CommandGroup;
}

export function CommandGroupItems({ group }: CommandGroupItemsProps) {
  return (
    <Box sx={{ marginBottom: "6px" }}>
      <Box
        sx={{
          fontSize: "11px",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "1px",
          color: textSecondary,
          padding: `${css.layout.space.sm} 10px ${css.layout.space.xs}`,
        }}
      >
        {group.heading}
      </Box>
      {group.items.map((item) => (
        <Box
          component="button"
          key={item.value}
          type="button"
          onClick={() => item.onSelect?.()}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            width: "100%",
            border: "none",
            background: "none",
            cursor: "pointer",
            textAlign: "left",
            padding: "9px 10px",
            borderRadius: css.radius.button,
            fontSize: "14px",
            color: textPrimary,
            fontFamily: "inherit",
            transition: `all ${css.motion.duration.hover} ${css.motion.easing.curve}`,
          }}
        >
          {item.icon && (
            <Box component="span" sx={{ color: css.colors.primary }}>
              {item.icon}
            </Box>
          )}
          <Box component="span">{item.label}</Box>
        </Box>
      ))}
    </Box>
  );
}
