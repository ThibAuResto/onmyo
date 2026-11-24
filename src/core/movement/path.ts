/** A point in world pixels. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Where a walk along a path stands: the point, and the leg it is on (0 = first). */
export interface PathPoint extends Point {
  readonly leg: number;
}

/** Grid walkers count tiles across plus tiles down: a diagonal leg costs both. */
const legLength = (a: Point, b: Point): number => Math.abs(b.x - a.x) + Math.abs(b.y - a.y);

/** The length of the path through `points`, in order. */
export function pathLength(points: readonly Point[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (a !== undefined && b !== undefined) total += legLength(a, b);
  }
  return total;
}

/**
 * The point `distance` along the path through `points`, clamped to its ends.
 * A scripted walk tweens one distance over its whole duration and reads its
 * point here, so it lasts the same at any frame rate (GAME_DESIGN.md §10.3).
 */
export function pointAlong(points: readonly Point[], distance: number): PathPoint {
  const first = points[0] ?? { x: 0, y: 0 };
  let left = Math.max(0, distance);
  let last: PathPoint = { x: first.x, y: first.y, leg: 0 };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (a === undefined || b === undefined) continue;
    const length = legLength(a, b);
    if (length === 0) continue;
    const leg = i - 1;
    if (left <= length) {
      const f = left / length;
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, leg };
    }
    left -= length;
    last = { x: b.x, y: b.y, leg };
  }
  return last;
}
