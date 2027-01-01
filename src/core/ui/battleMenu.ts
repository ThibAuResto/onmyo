import type { BattleSpell } from '../combat/model';
import type { GridMove } from '../menu/grid';
import type { UiRect } from './dialogueBand';

/** How many attacks a creature has at most, side by side in the menu (GAME_DESIGN.md §9.1). */
export const ATTACK_SLOTS = 2;
/** The team, when the player picks who comes out: 2 × 2. */
export const TEAM_SLOTS = 4;

/** What « Actions » opens: a spell, an order to who watches there, another out. */
export type SideItem =
  { kind: 'spell'; method: BattleSpell } | { kind: 'order' } | { kind: 'switch' };

/** Its buttons go by family (#604): what captures, what helps, then the team. */
export type Family = 'capture' | 'support' | 'team';
const FAMILIES: readonly Family[] = ['capture', 'support', 'team'];
const CAPTURES: readonly BattleSpell[] = ['tame', 'bind'];

export const familyOf = (item: SideItem): Family =>
  item.kind !== 'spell' ? 'team' : CAPTURES.includes(item.method) ? 'capture' : 'support';

/** The same, a family after the other. */
export const byFamily = (side: readonly SideItem[]): readonly SideItem[] =>
  FAMILIES.flatMap((family) => side.filter((item) => familyOf(item) === family));

/** How much of their width two boxes share: below 0, how far apart they are. */
const shared = (a: UiRect, b: UiRect): number =>
  Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);

/** True when one is beside the other, whatever their heights. */
const level = (a: UiRect, b: UiRect): boolean =>
  Math.min(a.y + a.height, b.y + b.height) > Math.max(a.y, b.y);

/**
 * Where a move leads in a menu of `boxes`, from the one at `at`. Left and right go along what is
 * beside it and wrap. Up and down go to the next row, to the box most in line with it, the first
 * if it is a tie (within the pixel that rounding gives some).
 */
export function stepInMenu(at: number, move: GridMove, boxes: readonly UiRect[]): number {
  const from = boxes[at];
  if (from === undefined) return at;
  const all = boxes.map((box, i) => ({ box, i }));
  if (move === 'left' || move === 'right') {
    const row = all.filter(({ box }) => level(box, from)).sort((a, b) => a.box.x - b.box.x);
    const place = row.findIndex(({ i }) => i === at) + (move === 'left' ? -1 : 1);
    return row.at(place % row.length)?.i ?? at;
  }
  const tops = [...new Set(boxes.map(({ y }) => y))].sort((a, b) => a - b);
  const top = tops.indexOf(from.y) + (move === 'up' ? -1 : 1);
  const next = tops.at(top % tops.length) ?? from.y;
  if (next === from.y) return at;
  return all
    .filter(({ box }) => box.y === next)
    .reduce((best, one) => (shared(one.box, from) > shared(best.box, from) + 1 ? one : best)).i;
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
