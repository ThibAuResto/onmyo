import { describe, expect, it } from 'vitest';
import { bindHolds, bondOf, tameGain } from './capture';
import type { CaptureRules } from './model';

const RULES: CaptureRules = {
  tame: { goal: 100, gain: 30, healthyGain: 50, healthyShare: 0.5 },
  bind: { maxHpShare: 1 / 3 },
  outcome: {
    tame: { morale: 10, loyalty: 1, mayTurnDark: false },
    bind: { morale: -10, loyalty: 0.5, mayTurnDark: true },
  },
};

describe('tameGain', () => {
  it('earns more trust from a creature still in good health', () => {
    expect(tameGain(30, 30, RULES)).toBe(50);
    expect(tameGain(16, 30, RULES)).toBe(50);
  });

  it('earns less once the creature is hurt', () => {
    expect(tameGain(15, 30, RULES)).toBe(30);
    expect(tameGain(1, 30, RULES)).toBe(30);
  });
});

describe('bindHolds', () => {
  it('holds only on a creature weakened to its last third', () => {
    expect(bindHolds(10, 30, RULES)).toBe(true);
    expect(bindHolds(1, 30, RULES)).toBe(true);
    expect(bindHolds(11, 30, RULES)).toBe(false);
    expect(bindHolds(30, 30, RULES)).toBe(false);
  });
});

describe('bondOf', () => {
  it('makes a tamed creature loyal and moves morale towards light', () => {
    expect(bondOf('takoro', 'tame', RULES)).toEqual({
      species: 'takoro',
      method: 'tame',
      morale: 10,
      loyalty: 1,
      mayTurnDark: false,
    });
  });

  it('makes a bound creature less loyal, liable to turn dark, and morale darker', () => {
    expect(bondOf('takoro', 'bind', RULES)).toEqual({
      species: 'takoro',
      method: 'bind',
      morale: -10,
      loyalty: 0.5,
      mayTurnDark: true,
    });
  });
});
