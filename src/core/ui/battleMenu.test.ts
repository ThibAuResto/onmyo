import { describe, expect, it } from 'vitest';
import { moveInGrid } from '../menu/grid';
import { attackCell, menuColumnSizes, spellCell, trustBoxes } from './battleMenu';

describe('the battle menu grid', () => {
  it('lays attacks out row by row, two per row', () => {
    expect([0, 1, 2, 3].map(attackCell)).toEqual([
      { column: 0, row: 0 },
      { column: 1, row: 0 },
      { column: 0, row: 1 },
      { column: 1, row: 1 },
    ]);
  });

  it('puts the spells in a third column', () => {
    expect([0, 1].map((i) => spellCell(i, 2))).toEqual([
      { column: 2, row: 0 },
      { column: 2, row: 1 },
    ]);
  });

  it('puts more than three spells in two columns, and the cursor reaches them all (#539)', () => {
    expect([0, 1, 2, 3, 4].map((i) => spellCell(i, 5))).toEqual([
      { column: 2, row: 0 },
      { column: 3, row: 0 },
      { column: 2, row: 1 },
      { column: 3, row: 1 },
      { column: 2, row: 2 },
    ]);
    const sizes = menuColumnSizes(4, 5);
    expect(sizes).toEqual([2, 2, 3, 2]);
    expect(moveInGrid(attackCell(1), 'right', sizes)).toEqual(spellCell(0, 5));
    expect(moveInGrid(spellCell(0, 5), 'right', sizes)).toEqual(spellCell(1, 5));
    expect(moveInGrid(spellCell(4, 5), 'right', sizes)).toEqual(spellCell(3, 5));
  });

  it('counts the rows of each column, for 1 to 4 attacks and 2 spells', () => {
    expect(menuColumnSizes(1, 2)).toEqual([1, 0, 2]);
    expect(menuColumnSizes(2, 2)).toEqual([1, 1, 2]);
    expect(menuColumnSizes(3, 2)).toEqual([2, 1, 2]);
    expect(menuColumnSizes(4, 2)).toEqual([2, 2, 2]);
  });

  it('refuses more attacks than the grid holds', () => {
    expect(() => menuColumnSizes(5, 2)).toThrow(RangeError);
  });

  // #62: a third and a fourth attack get a cell of their own, and the cursor reaches them.
  it('lets the cursor reach every cell with 4 attacks', () => {
    const sizes = menuColumnSizes(4, 2);
    expect(moveInGrid(attackCell(0), 'down', sizes)).toEqual(attackCell(2));
    expect(moveInGrid(attackCell(2), 'right', sizes)).toEqual(attackCell(3));
    expect(moveInGrid(attackCell(3), 'right', sizes)).toEqual(spellCell(1, 2));
    expect(moveInGrid(spellCell(1, 2), 'right', sizes)).toEqual(attackCell(2));
  });

  it('never stops on an empty cell with 3 attacks', () => {
    const sizes = menuColumnSizes(3, 2);
    // Under the second attack is an empty cell: down wraps back to it.
    expect(moveInGrid(attackCell(1), 'down', sizes)).toEqual(attackCell(1));
    // From the third attack, right skips the empty cell's row to the column's last one.
    expect(moveInGrid(attackCell(2), 'right', sizes)).toEqual(attackCell(1));
  });

  it('skips the empty second column with a single attack', () => {
    const sizes = menuColumnSizes(1, 2);
    expect(moveInGrid(attackCell(0), 'right', sizes)).toEqual(spellCell(0, 2));
    expect(moveInGrid(spellCell(0, 2), 'left', sizes)).toEqual(attackCell(0));
  });

  it('wraps a duel menu, with no spell column, from the last attack to the first (#107)', () => {
    const sizes = menuColumnSizes(2, 0);
    expect(moveInGrid(attackCell(1), 'right', sizes)).toEqual(attackCell(0));
    expect(moveInGrid(attackCell(0), 'left', sizes)).toEqual(attackCell(1));
  });
});

describe('trustBoxes', () => {
  it('shows nothing before taming starts', () => {
    expect(trustBoxes(0, 100, 3)).toBe(0);
  });

  it('fills one box as soon as there is some trust', () => {
    expect(trustBoxes(1, 100, 3)).toBe(1);
    expect(trustBoxes(30, 100, 3)).toBe(1);
  });

  it('follows the share of the goal in between', () => {
    expect(trustBoxes(50, 100, 3)).toBe(1);
    expect(trustBoxes(70, 100, 3)).toBe(2);
  });

  it('keeps the last box for the capture itself', () => {
    expect(trustBoxes(99, 100, 3)).toBe(2);
    expect(trustBoxes(100, 100, 3)).toBe(3);
  });
});
