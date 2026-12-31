import { BATTLE_BAND } from '../../../data/ui/washi';
import type { GridCell } from '../menu/grid';

/** The attack grid: 2 × 2 cells (GAME_DESIGN.md §9.1), filled row by row. */
export const ATTACK_COLUMNS = 2;
export const ATTACK_SLOTS = 4;
/** How many columns the capture spells take, right of the grid. */
export const spellColumns = (spells: number): number => (spells > BATTLE_BAND.spells.rows ? 2 : 1);

/** Where the attack at `index` (menu order) sits in the grid. */
export function attackCell(index: number): GridCell {
  return { column: index % ATTACK_COLUMNS, row: Math.floor(index / ATTACK_COLUMNS) };
}

/** Where the spell at `index` of `spells` sits: past the grid's columns, filled row by row. */
export function spellCell(index: number, spells: number): GridCell {
  const columns = spellColumns(spells);
  return { column: ATTACK_COLUMNS + (index % columns), row: Math.floor(index / columns) };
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
  const filled = (items: number, columns: number): number[] =>
    Array.from({ length: columns }, (_, column) => Math.ceil((items - column) / columns));
  return [...filled(attacks, ATTACK_COLUMNS), ...filled(spells, spellColumns(spells))];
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
