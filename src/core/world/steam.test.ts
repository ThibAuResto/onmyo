import { describe, expect, it } from 'vitest';
import { STEAM } from '../../../data/steam';
import { puffsAt } from './steam';

const view = { x: 0, y: 0, width: 640, height: 360 };
const springs = Array.from({ length: 12 }, (_, i) => ({ x: 3 + (i % 4), y: 5 + (i >> 2) }));

describe('the steam of the hot springs (#394)', () => {
  it('rises from the water, and thins before it goes', () => {
    for (let ms = 0; ms < STEAM.lifeMs * 2; ms += 130) {
      for (const { x, y, radius, alpha } of puffsAt(STEAM, springs, ms, view)) {
        expect(alpha).toBeGreaterThan(0);
        expect(alpha).toBeLessThanOrEqual(STEAM.alpha);
        expect(radius).toBeLessThanOrEqual(STEAM.radius[1]);
        expect([x, y, radius].every(Number.isInteger)).toBe(true);
        expect(y).toBeGreaterThan(5 * 32 - STEAM.rise - 1);
      }
    }
  });

  it('never stops all at once, and is not drawn out of sight', () => {
    for (let ms = 0; ms < STEAM.lifeMs; ms += 200)
      expect(puffsAt(STEAM, springs, ms, view).length).toBeGreaterThan(2);
    expect(puffsAt(STEAM, springs, 900, { ...view, x: 2000 })).toEqual([]);
  });
});
