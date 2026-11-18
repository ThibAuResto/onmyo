/** A cell of a menu laid out in columns and rows. */
export interface GridCell {
  readonly column: number;
  readonly row: number;
}

export type GridMove = 'up' | 'down' | 'left' | 'right';

/** True when both cells are the same: the cursor did not move. */
export function sameCell(a: GridCell, b: GridCell): boolean {
  return a.column === b.column && a.row === b.row;
}

/**
 * Moves the cursor of a menu whose columns may have different lengths
 * (`columnSizes[c]` rows in column c), wrapping around at each edge.
 * Across columns, the row is kept, or clamped to the last row of a shorter one.
 */
export function moveInGrid(
  cell: GridCell,
  move: GridMove,
  columnSizes: readonly number[],
): GridCell {
  const wrap = (value: number, size: number): number => (value + size) % size;
  const rows = columnSizes[cell.column] ?? 0;
  if (rows === 0) return cell;
  const across = (column: number): GridCell => {
    const size = columnSizes[column] ?? 0;
    return size === 0 ? cell : { column, row: Math.min(cell.row, size - 1) };
  };
  switch (move) {
    case 'up':
      return { column: cell.column, row: wrap(cell.row - 1, rows) };
    case 'down':
      return { column: cell.column, row: wrap(cell.row + 1, rows) };
    case 'left':
      return across(wrap(cell.column - 1, columnSizes.length));
    case 'right':
      return across(wrap(cell.column + 1, columnSizes.length));
  }
}
