import { NO_VIGIL } from '../core/vigil/vigil';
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

describe('the team and the walled garden (#219)', () => {
  it('takes captures while there is room, then sends them to the garden', () => {
    const progress = new Progress();
    expect([1, 2, 3, 4].map(() => progress.record(TAMED))).toEqual([true, true, true, false]);
    expect(progress.team).toEqual([0, 1, 2]);
    expect(progress.toggleTeam(3)).toBe('full');
    expect(progress.toggleTeam(0)).toBe('leaves');
    expect(progress.toggleTeam(3)).toBe('joins');
    expect(progress.team).toEqual([1, 2, 3]);
    expect(progress.bonds).toHaveLength(4);
  });
});

describe('Progress', () => {
  it('keeps each bond and moves the morale its way', () => {
    const progress = new Progress();
    progress.record(TAMED);
    progress.record(TAMED);
    progress.record(BOUND);
    expect(progress.bonds.map((b) => b.method)).toEqual(['tame', 'tame', 'bind']);
    expect(progress.morale.value).toBe(10);
  });

  it('has no house nor shiki before the ceremony, then the house’s shiki', () => {
    const progress = new Progress();
    expect(progress.house).toBeNull();
    expect(progress.shiki).toBeNull();
    progress.join('ardemont');
    expect(progress.house).toBe('ardemont');
    expect(progress.shiki).toBe('aobi');
  });

  it('joins a house only once', () => {
    const progress = new Progress(0, [], 'sagemer');
    expect(() => progress.join('ardemont')).toThrow();
    expect(progress.shiki).toBe('kawaro');
  });

  it('refuses a bond with a species the data does not know', () => {
    const progress = new Progress();
    expect(() => progress.record({ ...TAMED, species: 'nobody' })).toThrow();
    expect(progress.bonds).toHaveLength(0);
    expect(progress.morale.value).toBe(0);
  });
});

describe('Progress spells', () => {
  it('knows no capture spell in a new game, before the first lesson', () => {
    const progress = new Progress();
    expect(progress.spells).toEqual([]);
    expect(progress.knows('tame')).toBe(false);
  });

  it('learns each spell once, in the order taught', () => {
    const progress = new Progress();
    progress.learn(['bind']);
    progress.learn(['tame', 'bind']);
    expect(progress.spells).toEqual(['bind', 'tame']);
    expect(progress.knows('tame')).toBe(true);
  });
});

describe('Progress year', () => {
  it('starts a new game in year 1, and moves on one year at a time', () => {
    const progress = new Progress();
    expect(progress.year).toBe(1);
    progress.nextYear();
    expect(progress.year).toBe(2);
  });

  it('has no year after the seventh', () => {
    const progress = new Progress(0, [], null, [], [], [], 7);
    expect(() => progress.nextYear()).toThrow(/year 7/);
    expect(progress.year).toBe(7);
  });
});

describe('Progress climaxes (#188)', () => {
  it('waits for every climax in a new game', () => {
    const progress = new Progress();
    expect(progress.climaxes).toEqual([]);
    expect(progress.endingOf('year1')).toBeNull();
  });

  it('ends a climax once: its ending sticks and moves the morale more than a capture', () => {
    const progress = new Progress();
    progress.endClimax('year1', 'repelled');
    expect(progress.endingOf('year1')).toBe('repelled');
    expect(progress.climaxes).toEqual([{ id: 'year1', ending: 'repelled' }]);
    expect(progress.morale.value).toBe(-25);
    expect(() => progress.endClimax('year1', 'soothed')).toThrow(/already over/);
    expect(progress.morale.value).toBe(-25);
  });

  it('soothing leans to light', () => {
    const progress = new Progress();
    progress.endClimax('year1', 'soothed');
    expect(progress.morale.value).toBe(25);
  });

  it('keeps the climaxes a save holds', () => {
    const progress = Progress.restore({
      morale: 0,
      bonds: [],
      house: null,
      duels: [],
      spells: [],
      wilds: [],
      year: 1,
      climaxes: [{ id: 'year1', ending: 'soothed' }],
      captured: [],
      beats: [],
      team: [],
      avatar: { name: 'Haru', look: 'short', outfit: 'sea' },
      vigil: NO_VIGIL,
    });
    expect(progress.endingOf('year1')).toBe('soothed');
  });
});
