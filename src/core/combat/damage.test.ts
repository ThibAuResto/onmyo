import { describe, expect, it } from 'vitest';
import { damage, effectiveness, matchupOf } from './damage';
import type { CombatRules } from './model';

const RULES: CombatRules = {
  amplify: 1.5,
  parry: 0.5,
  strong: 2,
  weak: 0.5,
  spread: 0.2,
  parryGesture: { kind: 'tap', durationMs: 1000, targetMs: 500, toleranceMs: 100 },
  holdBarSpan: 1.3,
  disobey: 0.3,
  heal: { share: 0.4, gestureFactor: 1.5, casts: 1 },
  shield: { missed: { through: 0.5, blows: 1 }, landed: { through: 0.2, blows: 2 }, casts: 1 },
  slow: { missed: 1.5, landed: 2, turns: 2, casts: 1 },
  watcher: { lastShare: 0.25, orderFactor: 2 },
};

const CHART = { fire: ['forest'], forest: ['water'], water: ['fire'] };

const BASE = {
  power: 10,
  attack: 10,
  defense: 10,
  effectiveness: 1,
  amplified: false,
  parried: false,
  through: 1,
  roll: 0,
};

describe('effectiveness', () => {
  it('is strong when the attack type beats the defender type', () => {
    expect(effectiveness('water', 'fire', CHART, RULES)).toBe(2);
  });

  it('is weak the other way round', () => {
    expect(effectiveness('fire', 'water', CHART, RULES)).toBe(0.5);
  });

  it('is neutral for any pair the chart does not list', () => {
    expect(effectiveness('rock', 'water', CHART, RULES)).toBe(1);
    expect(effectiveness('water', 'water', CHART, RULES)).toBe(1);
  });
});

// Shown in the menu before the player picks (GAME_DESIGN.md §9.1, efficacité visible).
describe('matchupOf', () => {
  it('names the matchup the factor comes from', () => {
    expect(matchupOf('water', 'fire', CHART)).toBe('strong');
    expect(matchupOf('fire', 'water', CHART)).toBe('weak');
    expect(matchupOf('rock', 'water', CHART)).toBe('neutral');
  });
});

describe('damage', () => {
  it('scales power by attack over defense', () => {
    expect(damage(BASE, RULES)).toBe(10);
    expect(damage({ ...BASE, attack: 20 }, RULES)).toBe(20);
    expect(damage({ ...BASE, defense: 20 }, RULES)).toBe(5);
  });

  it('applies type effectiveness', () => {
    expect(damage({ ...BASE, effectiveness: 2 }, RULES)).toBe(20);
    expect(damage({ ...BASE, effectiveness: 0.5 }, RULES)).toBe(5);
  });

  it('hits harder when amplified, softer when parried', () => {
    expect(damage({ ...BASE, amplified: true }, RULES)).toBe(15);
    expect(damage({ ...BASE, parried: true }, RULES)).toBe(5);
    expect(damage({ ...BASE, amplified: true, parried: true }, RULES)).toBe(8);
  });

  it('loses up to the spread with the roll', () => {
    expect(damage({ ...BASE, roll: 0.5 }, RULES)).toBe(9);
    expect(damage({ ...BASE, roll: 0.999 }, RULES)).toBe(8);
  });

  it('always deals at least 1', () => {
    expect(damage({ ...BASE, power: 1, defense: 100, effectiveness: 0.5 }, RULES)).toBe(1);
  });
});
