import { describe, expect, it } from 'vitest';
import type { Bond } from '../core/combat/model';
import { Progress } from './installProgress';

const TAMED: Bond = {
  species: 'takoro',
  method: 'tame',
  morale: 10,
  loyalty: 1,
  mayTurnDark: false,
};
const BOUND: Bond = {
  species: 'takoro',
  method: 'bind',
  morale: -10,
  loyalty: 0.5,
  mayTurnDark: true,
};

describe('Progress', () => {
  it('keeps each bond and moves the morale its way', () => {
    const progress = new Progress();
    progress.record(TAMED);
    progress.record(TAMED);
    progress.record(BOUND);
    expect(progress.bonds.map((b) => b.method)).toEqual(['tame', 'tame', 'bind']);
    expect(progress.morale.value).toBe(10);
  });

  it('refuses a bond with a species the data does not know', () => {
    const progress = new Progress();
    expect(() => progress.record({ ...TAMED, species: 'nobody' })).toThrow();
    expect(progress.bonds).toHaveLength(0);
    expect(progress.morale.value).toBe(0);
  });
});
