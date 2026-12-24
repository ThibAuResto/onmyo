import { describe, expect, it } from 'vitest';
import { seeded } from './random';

describe('seeded', () => {
  it('gives the same numbers for the same seed, in [0, 1)', () => {
    const one = seeded(3);
    const two = seeded(3);
    for (let i = 0; i < 100; i++) {
      const value = one();
      expect(value).toBe(two());
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('gives other numbers for another seed', () => {
    expect(seeded(1)()).not.toBe(seeded(2)());
  });
});
