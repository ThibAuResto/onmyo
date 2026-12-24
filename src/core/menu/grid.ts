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
 * Across columns, the row is kept, or clamped to the last row of a shorter one;
 * an empty column is stepped over.
 */
export function moveInGrid(
  cell: GridCell,
  move: GridMove,
  columnSizes: readonly number[],
): GridCell {
  const wrap = (value: number, size: number): number => (value + size) % size;
  const rows = columnSizes[cell.column] ?? 0;
  if (rows === 0) return cell;
  // Empty columns are stepped over: a press never lands on nothing (#107).
  const across = (step: 1 | -1): GridCell => {
    let column = cell.column;
    for (let tries = 1; tries < columnSizes.length; tries++) {
      column = wrap(column + step, columnSizes.length);
      const size = columnSizes[column] ?? 0;
      if (size > 0) return { column, row: Math.min(cell.row, size - 1) };
    }
    return cell;
  };
  switch (move) {
    case 'up':
      return { column: cell.column, row: wrap(cell.row - 1, rows) };
    case 'down':
      return { column: cell.column, row: wrap(cell.row + 1, rows) };
    case 'left':
      return across(-1);
    case 'right':
      return across(1);
  }
}
