import type { Scenery, Terrain } from './scenery';

/** A field under water, as the tiles it spans: wide enough to hold a moon. */
export interface MoonPool {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Fields smaller than this hold no moon. */
const LEAST = { width: 3, height: 2 } as const;

/**
 * *Tagoto no tsuki*: a moon in each field (docs/year-2.md). Every flooded field
 * of the zone, a field being the tiles of water that touch; the night of the
 * harvest moon, the ponds hold one too.
 */
export function moonPools(
  scenery: Pick<Scenery, 'width' | 'height' | 'terrain'>,
  waters: readonly Terrain[] = ['paddy'],
): MoonPool[] {
  const seen = new Set<number>();
  const pools: MoonPool[] = [];
  const isWater = (x: number, y: number): boolean =>
    x >= 0 &&
    y >= 0 &&
    x < scenery.width &&
    y < scenery.height &&
    waters.includes(scenery.terrain(x, y));
  for (let y = 0; y < scenery.height; y++) {
    for (let x = 0; x < scenery.width; x++) {
      if (!isWater(x, y) || seen.has(y * scenery.width + x)) continue;
      let [left, right, top, bottom] = [x, x, y, y];
      const queue = [{ x, y }];
      seen.add(y * scenery.width + x);
      for (let tile = queue.pop(); tile !== undefined; tile = queue.pop()) {
        left = Math.min(left, tile.x);
        right = Math.max(right, tile.x);
        top = Math.min(top, tile.y);
        bottom = Math.max(bottom, tile.y);
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const) {
          const next = { x: tile.x + dx, y: tile.y + dy };
          const at = next.y * scenery.width + next.x;
          if (!isWater(next.x, next.y) || seen.has(at)) continue;
          seen.add(at);
          queue.push(next);
        }
      }
      const pool = { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
      if (pool.width < LEAST.width || pool.height < LEAST.height) continue;
      // A pond has no straight banks: its moon keeps to the middle.
      const inset = {
        x: (pool.width - LEAST.width) / 2,
        y: (pool.height - LEAST.height) / 2,
      };
      pools.push(
        scenery.terrain(x, y) === 'paddy'
          ? pool
          : { ...LEAST, x: pool.x + inset.x, y: pool.y + inset.y },
      );
    }
  }
  return pools;
}

/**
 * Where a field's moon lies for someone at `eye`, in tiles: a reflection
 * follows whoever looks, and stops at the bank.
 */
export function moonIn(
  pool: MoonPool,
  eye: { readonly x: number; readonly y: number },
): {
  readonly x: number;
  readonly y: number;
} {
  const middle = { x: pool.x + pool.width / 2, y: pool.y + pool.height / 2 };
  const drift = (from: number, to: number, room: number): number =>
    from + Math.max(-room, Math.min(room, (to - from) * 0.4));
  return {
    x: drift(middle.x, eye.x, pool.width / 2 - 1),
    y: drift(middle.y, eye.y, pool.height / 2 - 0.9),
  };
}
