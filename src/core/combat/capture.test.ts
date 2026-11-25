import { describe, expect, it } from 'vitest';
import { bindHolds, bondOf, mayCapture, tameGain } from './capture';
import type { CaptureRules } from './model';

const RULES: CaptureRules = {
  tame: { goal: 100, gain: 30, healthyGain: 50, healthyShare: 0.5, gestureFactor: 1.5 },
  bind: { maxHpShare: 1 / 3, gestureHpShare: 0.4 },
  outcome: {
    tame: { morale: 10, loyalty: 1, mayTurnDark: false },
    bind: { morale: -10, loyalty: 0.5, mayTurnDark: true },
  },
};

describe('tameGain', () => {
  it('earns more trust from a creature still in good health', () => {
    expect(tameGain(30, 30, RULES, 'miss')).toBe(50);
    expect(tameGain(16, 30, RULES, 'miss')).toBe(50);
  });

  it('earns less once the creature is hurt', () => {
    expect(tameGain(15, 30, RULES, 'miss')).toBe(30);
    expect(tameGain(1, 30, RULES, 'miss')).toBe(30);
  });

  it('earns half more when the gesture landed (#58)', () => {
    expect(tameGain(30, 30, RULES, 'success')).toBe(75);
    expect(tameGain(15, 30, RULES, 'success')).toBe(45);
  });

  it('rounds the earned trust to a whole number', () => {
    const odd = { ...RULES, tame: { ...RULES.tame, gain: 31 } };
    expect(tameGain(1, 30, odd, 'success')).toBe(47);
  });
});

describe('bindHolds', () => {
  it('holds only on a creature weakened to its last third', () => {
    expect(bindHolds(10, 30, RULES, 'miss')).toBe(true);
    expect(bindHolds(1, 30, RULES, 'miss')).toBe(true);
    expect(bindHolds(11, 30, RULES, 'miss')).toBe(false);
    expect(bindHolds(30, 30, RULES, 'miss')).toBe(false);
  });

  it('holds a little higher when the gesture landed (#58)', () => {
    expect(bindHolds(12, 30, RULES, 'success')).toBe(true);
    expect(bindHolds(11, 30, RULES, 'success')).toBe(true);
    expect(bindHolds(13, 30, RULES, 'success')).toBe(false);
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

describe('mayCapture', () => {
  it('allows a creature of a rank up to the school year (GAME_DESIGN.md §3.2)', () => {
    expect(mayCapture(1, 1)).toBe(true);
    expect(mayCapture(3, 5)).toBe(true);
    expect(mayCapture(5, 5)).toBe(true);
  });

  it('forbids a creature ranked above the school year', () => {
    expect(mayCapture(2, 1)).toBe(false);
    expect(mayCapture(5, 1)).toBe(false);
    expect(mayCapture(7, 6)).toBe(false);
  });
});
