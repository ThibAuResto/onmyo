/** A cell of a menu laid out in columns and rows. */
export interface GridCell {
  readonly column: number;
  readonly row: number;
}

export type GridMove = 'up' | 'down' | 'left' | 'right';

/** Moves within a full `columns` × `rows` grid, wrapping around at each edge. */
export function moveInGrid(
  cell: GridCell,
  move: GridMove,
  columns: number,
  rows: number,
): GridCell {
  const wrap = (value: number, size: number): number => (value + size) % size;
  switch (move) {
    case 'up':
      return { column: cell.column, row: wrap(cell.row - 1, rows) };
    case 'down':
      return { column: cell.column, row: wrap(cell.row + 1, rows) };
    case 'left':
      return { column: wrap(cell.column - 1, columns), row: cell.row };
    case 'right':
      return { column: wrap(cell.column + 1, columns), row: cell.row };
  }
}
