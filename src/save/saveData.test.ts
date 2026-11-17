import { describe, expect, it } from 'vitest';
import type { Bond } from '../core/combat/model';
import { Progress } from '../progress/installProgress';
import {
  fromFileText,
  migrate,
  parseSave,
  SAVE_VERSION,
  SaveError,
  snapshot,
  toFileText,
  type SaveData,
} from './saveData';

const TAMED: Bond = {
  species: 'takoro',
  method: 'tame',
  morale: 10,
  loyalty: 1,
  mayTurnDark: false,
};
const BOUND: Bond = {
  species: 'kawaro',
  method: 'bind',
  morale: -10,
  loyalty: 0.5,
  mayTurnDark: true,
};
const NOW = new Date('2026-11-17T10:00:00.000Z');

function played(): Progress {
  const progress = new Progress();
  progress.record(TAMED);
  progress.record(BOUND);
  progress.record(TAMED);
  return progress;
}

const VALID: SaveData = {
  version: SAVE_VERSION,
  savedAt: NOW.toISOString(),
  place: { zone: 'house', spawn: 'entrance' },
  morale: 10,
  bonds: [TAMED, BOUND, TAMED].map((b) => ({ ...b, species: b.species as 'takoro' })),
};

describe('snapshot', () => {
  it('records where the player is, the morale and every bond', () => {
    const save = snapshot(played(), { zone: 'house', spawn: 'entrance' }, NOW);
    expect(save).toEqual(VALID);
  });

  it('copies the bonds: a later capture does not change a taken snapshot', () => {
    const progress = played();
    const save = snapshot(progress, { zone: 'outdoor', spawn: 'player' }, NOW);
    progress.record(BOUND);
    expect(save.bonds).toHaveLength(3);
  });
});

describe('parseSave', () => {
  it('reads back what snapshot wrote, through JSON', () => {
    const save = snapshot(played(), { zone: 'house', spawn: 'entrance' }, NOW);
    expect(fromFileText(toFileText(save))).toEqual(save);
  });

  it('gives a progress equal to the one saved', () => {
    const save = parseSave(JSON.parse(JSON.stringify(VALID)));
    const progress = Progress.restore(save);
    expect(progress.morale.value).toBe(10);
    expect(progress.bonds).toEqual(VALID.bonds);
  });

  it.each([
    ['not an object', 42],
    ['no version', { ...VALID, version: undefined }],
    ['a version from a newer game', { ...VALID, version: SAVE_VERSION + 1 }],
    ['an unknown zone', { ...VALID, place: { zone: 'moon', spawn: 'player' } }],
    ['an empty spawn', { ...VALID, place: { zone: 'house', spawn: '' } }],
    ['a spawn the zone does not have', { ...VALID, place: { zone: 'house', spawn: 'nowhere' } }],
    ['a spawn from another zone', { ...VALID, place: { zone: 'house', spawn: 'player' } }],
    ['a morale that is not a number', { ...VALID, morale: 'high' }],
    ['a morale past the gauge', { ...VALID, morale: 1000 }],
    ['bonds that are not a list', { ...VALID, bonds: {} }],
    ['a bond of an unknown species', { ...VALID, bonds: [{ ...TAMED, species: 'pikachu' }] }],
    ['a bond with an unknown method', { ...VALID, bonds: [{ ...TAMED, method: 'buy' }] }],
    ['a bond without loyalty', { ...VALID, bonds: [{ ...TAMED, loyalty: undefined }] }],
    ['a bad date', { ...VALID, savedAt: 'yesterday' }],
  ])('refuses %s', (_label, raw) => {
    expect(() => parseSave(raw)).toThrow(SaveError);
  });

  it('refuses a file that is not JSON', () => {
    expect(() => fromFileText('{ oops')).toThrow(SaveError);
  });
});

describe('migrate', () => {
  it('runs each step from the save version up to the current one', () => {
    const steps = {
      1: (old: Record<string, unknown>) => ({ ...old, version: 2, b: 'added' }),
      2: (old: Record<string, unknown>) => ({ ...old, version: 3, c: 'added' }),
    };
    expect(migrate({ version: 1, a: 'kept' }, 3, steps)).toEqual({
      version: 3,
      a: 'kept',
      b: 'added',
      c: 'added',
    });
  });

  it('leaves a save at the current version untouched', () => {
    expect(migrate({ version: 3 }, 3, {})).toEqual({ version: 3 });
  });

  it('fails loudly on a step that does not move one version up', () => {
    const steps = { 1: (old: Record<string, unknown>) => ({ ...old, b: 'added' }) };
    expect(() => migrate({ version: 1 }, 3, steps)).toThrow(/must give version 2/);
  });

  it('refuses a version with no step to bring it up', () => {
    expect(() => migrate({ version: 1 }, 3, {})).toThrow(SaveError);
  });
});
