import { describe, expect, it } from 'vitest';
import { moveInGrid, sameCell } from './grid';

const FULL = [3, 3];

describe('moveInGrid', () => {
  it('moves one cell each way', () => {
    const at = { column: 0, row: 1 };
    expect(moveInGrid(at, 'up', FULL)).toEqual({ column: 0, row: 0 });
    expect(moveInGrid(at, 'down', FULL)).toEqual({ column: 0, row: 2 });
    expect(moveInGrid(at, 'right', FULL)).toEqual({ column: 1, row: 1 });
  });

  it('wraps around at the edges', () => {
    expect(moveInGrid({ column: 0, row: 0 }, 'up', FULL)).toEqual({ column: 0, row: 2 });
    expect(moveInGrid({ column: 0, row: 2 }, 'down', FULL)).toEqual({ column: 0, row: 0 });
    expect(moveInGrid({ column: 0, row: 1 }, 'left', FULL)).toEqual({ column: 1, row: 1 });
    expect(moveInGrid({ column: 1, row: 1 }, 'right', FULL)).toEqual({ column: 0, row: 1 });
  });

  it('wraps within a column by its own length', () => {
    expect(moveInGrid({ column: 1, row: 1 }, 'down', [3, 2])).toEqual({ column: 1, row: 0 });
  });

  it('lands on the last row of a shorter column', () => {
    expect(moveInGrid({ column: 0, row: 2 }, 'right', [3, 2])).toEqual({ column: 1, row: 1 });
  });

  it('stays put rather than enter an empty column', () => {
    expect(moveInGrid({ column: 0, row: 1 }, 'right', [3, 0])).toEqual({ column: 0, row: 1 });
  });

  it('steps over an empty column, so every press moves (#107)', () => {
    // A duel's menu: two attacks, no spell column.
    expect(moveInGrid({ column: 1, row: 0 }, 'right', [1, 1, 0])).toEqual({ column: 0, row: 0 });
    expect(moveInGrid({ column: 0, row: 0 }, 'left', [1, 1, 0])).toEqual({ column: 1, row: 0 });
    expect(moveInGrid({ column: 0, row: 1 }, 'right', [2, 0, 2])).toEqual({ column: 2, row: 1 });
  });
});

describe('sameCell', () => {
  it('tells whether the cursor moved', () => {
    expect(sameCell({ column: 1, row: 2 }, { column: 1, row: 2 })).toBe(true);
    expect(sameCell({ column: 1, row: 2 }, { column: 0, row: 2 })).toBe(false);
    expect(sameCell({ column: 1, row: 2 }, { column: 1, row: 0 })).toBe(false);
  });
});
