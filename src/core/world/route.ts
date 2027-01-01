import type { TilePoint } from '../movement/Walker';

/** A way from one zone to another. */
export interface Way {
  readonly zone: string;
  readonly to: string;
}

type Step = readonly [dx: number, dy: number];
const NEXT: readonly Step[] = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
];
const idOf = ({ x, y }: TilePoint): string => `${x},${y}`;

/**
 * The shortest walk to whichever of `ends` is the nearest (#592), from `start`
 * on, with as few turns as it can: null when nobody can walk there. The ends may be blocked, as
 * someone to talk to is: then it stops in front of them.
 */
export function wayTo(
  start: TilePoint,
  ends: readonly TilePoint[],
  blocks: (x: number, y: number) => boolean,
): readonly TilePoint[] | null {
  const far = new Map(ends.map((end) => [idOf(end), 0]));
  const queue = [...ends];
  for (const at of queue) {
    if (far.has(idOf(start))) break;
    for (const [dx, dy] of NEXT) {
      const next = { x: at.x + dx, y: at.y + dy };
      const id = idOf(next);
      const isStart = id === idOf(start);
      if (far.has(id) || (!isStart && blocks(next.x, next.y))) continue;
      far.set(id, (far.get(idOf(at)) ?? 0) + 1);
      queue.push(next);
    }
  }
  let left = far.get(idOf(start));
  if (left === undefined) return null;
  const way = [start];
  let at = start;
  let ahead: Step = [0, 1];
  for (; left > 0; left--) {
    // Straight on as long as it gets nearer.
    for (const step of [ahead, ...NEXT]) {
      const next: TilePoint = { x: at.x + step[0], y: at.y + step[1] };
      if (far.get(idOf(next)) !== left - 1) continue;
      at = next;
      ahead = step;
      break;
    }
    way.push(at);
  }
  return way;
}

/** How many doors each zone is from the nearest of these: one from which none is reached is left out. */
export function doorsTo(
  zones: readonly string[],
  ways: readonly Way[],
): ReadonlyMap<string, number> {
  const far = new Map(zones.map((zone) => [zone, 0]));
  for (const [zone, hops] of far) {
    for (const way of ways) if (way.to === zone && !far.has(way.zone)) far.set(way.zone, hops + 1);
  }
  return far;
}
