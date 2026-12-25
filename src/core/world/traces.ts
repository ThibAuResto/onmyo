/**
 * What Arawa shows (#296, data/traces.ts): prints laid along a way, and how much
 * of each shows as the ink runs over the ground. Pure: the scene paints them.
 */
import { FEET, REVEAL, type TraceDef } from '../../../data/traces';
import { TILE } from '../scale';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Print extends Point {
  /** Quarter turns from "toes up", clockwise. */
  readonly turn: 0 | 1 | 2 | 3;
}

/** One foot after the other along the way, in world px, each side of it. */
export function printsOf({ path, foot }: Pick<TraceDef, 'path' | 'foot'>): Print[] {
  const { stride, spread } = FEET[foot];
  const prints: Print[] = [];
  let left = stride / 2;
  for (const [i, [bx, by]] of path.entries()) {
    const from = path[i - 1];
    if (from === undefined) continue;
    const a = { x: from[0] * TILE, y: from[1] * TILE };
    const [dx, dy] = [bx * TILE - a.x, by * TILE - a.y];
    const length = Math.hypot(dx, dy);
    if (length === 0) continue;
    const [ux, uy] = [dx / length, dy / length];
    const turn = Math.abs(ux) > Math.abs(uy) ? (ux > 0 ? 1 : 3) : uy > 0 ? 2 : 0;
    for (; left < length; left += stride) {
      const side = prints.length % 2 === 0 ? spread / 2 : -spread / 2;
      prints.push({
        x: Math.round(a.x + ux * left - uy * side),
        y: Math.round(a.y + uy * left + ux * side),
        turn,
      });
    }
    left -= length;
  }
  return prints;
}

/** How far the ink has run after `ms`, in world px: fast, then slower. */
export function inkReach(ms: number): number {
  const t = Math.max(0, Math.min(1, ms / REVEAL.runMs));
  return (1 - (1 - t) ** 2) * REVEAL.reach * TILE;
}

/** Whether the ink gets as far as `distance` px from the caster. */
export const reachedByInk = (distance: number): boolean => distance <= REVEAL.reach * TILE;

/** 0 to 1: how much a print at `distance` px from the caster shows, `ms` after the cast. */
export function printShown(ms: number, distance: number): number {
  if (!reachedByInk(distance) || inkReach(ms) < distance) return 0;
  const end = REVEAL.runMs + REVEAL.holdMs;
  const fade = Math.max(0, Math.min(1, 1 - (ms - end) / REVEAL.fadeMs));
  // The furthest ones are fainter: the ink thins out.
  return fade * (1 - 0.4 * (distance / (REVEAL.reach * TILE)));
}

/** 0 to 1: how near the spell is to being ready again; at 1, nothing shows any more. */
export const revealReady = (ms: number): number =>
  Math.min(1, ms / (REVEAL.runMs + REVEAL.holdMs + REVEAL.fadeMs));

/** Where a pixel of the foot's drawing goes once turned, from the middle of the print. */
export function turned(x: number, y: number, size: Point, turn: Print['turn']): Point {
  const [cx, cy] = [x - (size.x - 1) / 2, y - (size.y - 1) / 2];
  const [tx, ty] = (
    [
      [cx, cy],
      [-cy, cx],
      [-cx, -cy],
      [cy, -cx],
    ] as const
  )[turn];
  return { x: Math.round(tx), y: Math.round(ty) };
}
