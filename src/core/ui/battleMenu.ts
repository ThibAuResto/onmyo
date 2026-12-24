import type { GridCell } from '../menu/grid';

/** The attack grid: 2 × 2 cells (GAME_DESIGN.md §9.1), filled row by row. */
export const ATTACK_COLUMNS = 2;
export const ATTACK_SLOTS = 4;
/** The capture spells' column, right of the grid. */
export const SPELL_COLUMN = ATTACK_COLUMNS;

/** Where the attack at `index` (menu order) sits in the grid. */
export function attackCell(index: number): GridCell {
  return { column: index % ATTACK_COLUMNS, row: Math.floor(index / ATTACK_COLUMNS) };
}

/** Where the spell at `index` sits: one per row, in its own column. */
export function spellCell(index: number): GridCell {
  return { column: SPELL_COLUMN, row: index };
}

/**
 * Rows in each column of the menu, for `moveInGrid`: the grid's columns, then
 * the spells'. Filled row by row, each column holds its cells from the top,
 * so the cursor never lands on an empty one.
 */
export function menuColumnSizes(attacks: number, spells: number): number[] {
  if (attacks > ATTACK_SLOTS) {
    throw new RangeError(`The grid holds ${ATTACK_SLOTS} attacks, not ${attacks}`);
  }
  const columns = Array.from({ length: ATTACK_COLUMNS }, (_, column) =>
    Math.ceil((attacks - column) / ATTACK_COLUMNS),
  );
  return [...columns, spells];
}

/**
 * Filled trust boxes for `trust` out of `goal`: one as soon as taming starts,
 * the share of the goal in between, and the last one only at the capture.
 */
export function trustBoxes(trust: number, goal: number, boxes: number): number {
  if (trust <= 0) return 0;
  if (trust >= goal) return boxes;
  return Math.min(boxes - 1, Math.max(1, Math.floor((trust / goal) * boxes)));
}
