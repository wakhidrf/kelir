import MuiTable from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { css } from "../kelir-kit/kit-create-css";
import type { TableProps } from "../kelir-kit/kit-data-display-data";

const textPrimary = css.colors.textPrimary;
const textSecondary = css.colors.textSecondary;

// One notch tighter: dense tables (many columns) without changing the kit's
// color/anti-aliasing tokens. Size test: a six-column data table at desktop
// and mobile widths.
const DENSITY = {
  default: { cell: "14px", head: "14px", pad: "16px" },
  compact: { cell: "12px", head: "11px", pad: "8px 12px" },
} as const;

export function Table<TCell extends React.ReactNode = React.ReactNode>({
  headers,
  rows,
  density = "default",
}: TableProps<TCell>) {
  const sizes = DENSITY[density];
  return (
    <TableContainer
      sx={{
        borderRadius: css.radius.card,
        boxShadow: css.shadows.convex,
        border: `1px solid ${css.border.light}`,
        backgroundColor: css.colors.surface,
        overflowX: "auto",
        fontFamily: "inherit",
      }}
    >
      <MuiTable
        sx={{
          minWidth: density === "compact" ? 600 : 650,
          "& .MuiTableCell-root": {
            fontFamily: "inherit",
            borderBottom: `1px solid ${css.divider}`,
            color: textPrimary,
            padding: sizes.pad,
          },
        }}
      >
        <TableHead>
          <TableRow>
            {headers.map((header) => (
              <TableCell
                key={header}
                sx={{
                  fontWeight: 700,
                  color: textSecondary,
                  fontSize: sizes.head,
                }}
              >
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows
            .map((row, rowIndex) => ({ id: `row-${rowIndex}`, row }))
            .map((entry) => (
              <TableRow key={entry.id} hover>
                {entry.row
                  .map((cell, cellIndex) => ({
                    id: `cell-${cellIndex}`,
                    cell,
                  }))
                  .map((cellEntry) => (
                    <TableCell key={cellEntry.id} sx={{ fontSize: sizes.cell }}>
                      {cellEntry.cell}
                    </TableCell>
                  ))}
              </TableRow>
            ))}
        </TableBody>
      </MuiTable>
    </TableContainer>
  );
}
