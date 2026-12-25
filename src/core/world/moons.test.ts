import { describe, expect, it } from 'vitest';
import type { Scenery, Terrain } from './scenery';
import { moonIn, moonPools } from './moons';

const map = (...rows: string[]): Pick<Scenery, 'width' | 'height' | 'terrain'> => ({
  width: rows[0]?.length ?? 0,
  height: rows.length,
  terrain: (x, y): Terrain => (rows[y]?.[x] === 'p' ? 'paddy' : 'grass'),
});

describe('a moon in each field (#295)', () => {
  it('finds each flooded field once, whatever its shape, and leaves out the puddles', () => {
    expect(moonPools(map('.pppp..ppp', '.ppp...ppp', '.......ppp', 'pp........'))).toEqual([
      { x: 1, y: 0, width: 4, height: 2 },
      { x: 7, y: 0, width: 3, height: 3 },
    ]);
  });

  it('finds the ponds when asked, for the harvest moon', () => {
    expect(moonPools(map('ppp', 'ppp'), ['pond'])).toEqual([]);
    expect(moonPools(map('ppp', 'ppp'), ['paddy', 'pond'])).toHaveLength(1);
  });

  it('follows whoever looks, and never leaves the water', () => {
    const pool = { x: 10, y: 10, width: 8, height: 4 };
    expect(moonIn(pool, { x: 14, y: 12 })).toEqual({ x: 14, y: 12 });
    expect(moonIn(pool, { x: 16, y: 12 }).x).toBeCloseTo(14.8);
    for (const eye of [
      { x: 0, y: 0 },
      { x: 99, y: 99 },
    ]) {
      const { x, y } = moonIn(pool, eye);
      expect(x).toBeGreaterThanOrEqual(11);
      expect(x).toBeLessThanOrEqual(17);
      expect(y).toBeGreaterThan(10.8);
      expect(y).toBeLessThan(13.2);
    }
  });
});
