import type { CaptureMethod } from '../combat/model';
import type { TilePoint } from '../movement/Walker';

const SIDES = [
  { x: 0, y: -1 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 1, y: 0 },
] as const;

const away = (a: TilePoint, b: TilePoint): number => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/**
 * Where a creature of the walled garden goes next (GAME_DESIGN.md §5.4), one
 * tile at most: with the player in the garden, a tamed one comes near and a
 * bound one keeps its distance. Alone, they wander. `isFree` keeps them in the
 * garden, off everyone's tile. Null: it stays where it is.
 */
export function roam(
  from: TilePoint,
  method: CaptureMethod,
  player: TilePoint | null,
  isFree: (tile: TilePoint) => boolean,
  random: () => number,
): TilePoint | null {
  const free = SIDES.map((side) => ({ x: from.x + side.x, y: from.y + side.y })).filter(isFree);
  if (player === null) {
    // It rests as often as it walks.
    return random() < 0.5 ? null : (free[Math.floor(random() * free.length)] ?? null);
  }
  const now = away(from, player);
  // Beside the player already, a tamed one is where it wants to be.
  if (method === 'tame' && now === 1) return null;
  const better = free.filter((tile) =>
    // The player walked onto it: it steps aside, tamed or not.
    method === 'tame' && now > 0 ? away(tile, player) < now : away(tile, player) > now,
  );
  return better[Math.floor(random() * better.length)] ?? null;
}
