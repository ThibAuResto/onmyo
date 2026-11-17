import { describe, expect, it } from 'vitest';
import { moveInGrid } from './grid';

describe('moveInGrid', () => {
  it('moves one cell each way', () => {
    const at = { column: 0, row: 1 };
    expect(moveInGrid(at, 'up', 2, 3)).toEqual({ column: 0, row: 0 });
    expect(moveInGrid(at, 'down', 2, 3)).toEqual({ column: 0, row: 2 });
    expect(moveInGrid(at, 'right', 2, 3)).toEqual({ column: 1, row: 1 });
  });

  it('wraps around at the edges', () => {
    expect(moveInGrid({ column: 0, row: 0 }, 'up', 2, 3)).toEqual({ column: 0, row: 2 });
    expect(moveInGrid({ column: 0, row: 2 }, 'down', 2, 3)).toEqual({ column: 0, row: 0 });
    expect(moveInGrid({ column: 0, row: 1 }, 'left', 2, 3)).toEqual({ column: 1, row: 1 });
    expect(moveInGrid({ column: 1, row: 1 }, 'right', 2, 3)).toEqual({ column: 0, row: 1 });
  });
});
