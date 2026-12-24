import type { CaptureMethod } from '../combat/model';
import type { TilePoint } from '../movement/Walker';

const SIDES = [
  { x: 0, y: -1 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 1, y: 0 },
] as const;

const away = (a: TilePoint, b: TilePoint): number => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/** How far a tamed one strolls from the player, and how close a bound one lets them come, in tiles. */
const NEAR = 3;

/**
 * Where a creature of the walled garden goes next (GAME_DESIGN.md §5.4), one
 * tile at most. They wander; with the player in the garden, a tamed one comes
 * and strolls around them, a bound one keeps its distance. `isFree` keeps them
 * in the garden, off everyone's tile. Null: it stays where it is.
 */
export function roam(
  from: TilePoint,
  method: CaptureMethod,
  player: TilePoint | null,
  isFree: (tile: TilePoint) => boolean,
  random: () => number,
): TilePoint | null {
  const free = SIDES.map((side) => ({ x: from.x + side.x, y: from.y + side.y })).filter(isFree);
  const pick = (tiles: readonly TilePoint[]): TilePoint | null =>
    tiles[Math.floor(random() * tiles.length)] ?? null;
  // It rests as often as it walks.
  const stroll = (tiles: readonly TilePoint[]): TilePoint | null =>
    random() < 0.5 ? null : pick(tiles);
  if (player === null) return stroll(free);

  const now = away(from, player);
  const further = free.filter((tile) => away(tile, player) > now);
  // The player walked onto it: it steps aside, tamed or not.
  if (now === 0) return pick(further);
  if (method === 'tame') {
    if (now > NEAR) return pick(free.filter((tile) => away(tile, player) < now));
    return stroll(free.filter((tile) => away(tile, player) <= NEAR));
  }
  if (now < NEAR) return pick(further);
  return stroll(free.filter((tile) => away(tile, player) >= NEAR));
}
