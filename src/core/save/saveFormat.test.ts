import { describe, expect, it } from 'vitest';
import {
  fromFileText,
  migrate,
  parseSave,
  SAVE_VERSION,
  SaveError,
  snapshot,
  toFileText,
  type SaveCatalog,
  type SavedBond,
  type SaveData,
} from './saveFormat';

type Zone = 'field' | 'hut';
type Species = 'fox' | 'owl';

/** A tiny world, apart from the game's data. */
const SPAWNS: Record<Zone, readonly string[]> = { field: ['start'], hut: ['door'] };
const CATALOG: SaveCatalog<Zone, Species> = {
  moraleLimit: 100,
  isZone: (value): value is Zone => value === 'field' || value === 'hut',
  hasSpawn: (zone, spawn) => SPAWNS[zone].includes(spawn),
  isSpecies: (value): value is Species => value === 'fox' || value === 'owl',
};

const TAMED: SavedBond<Species> = {
  species: 'fox',
  method: 'tame',
  morale: 10,
  loyalty: 1,
  mayTurnDark: false,
};
const BOUND: SavedBond<Species> = {
  species: 'owl',
  method: 'bind',
  morale: -10,
  loyalty: 0.5,
  mayTurnDark: true,
};
const NOW = new Date('2026-11-17T10:00:00.000Z');
const STATE = { morale: 10, bonds: [TAMED, BOUND, TAMED] };

const VALID: SaveData<Zone, Species> = {
  version: SAVE_VERSION,
  savedAt: NOW.toISOString(),
  place: { zone: 'hut', spawn: 'door' },
  morale: 10,
  bonds: [TAMED, BOUND, TAMED],
};

describe('snapshot', () => {
  it('records where the player is, the morale and every bond', () => {
    expect(snapshot(STATE, { zone: 'hut', spawn: 'door' }, NOW)).toEqual(VALID);
  });

  it('copies the bonds: changing them later does not change a taken snapshot', () => {
    const bonds = [{ ...TAMED }];
    const save = snapshot({ morale: 0, bonds }, { zone: 'field', spawn: 'start' }, NOW);
    bonds.push(BOUND);
    expect(save.bonds).toHaveLength(1);
  });
});

describe('parseSave', () => {
  it('reads back what snapshot wrote, through JSON', () => {
    const save = snapshot(STATE, { zone: 'hut', spawn: 'door' }, NOW);
    expect(fromFileText(toFileText(save), CATALOG)).toEqual(save);
  });

  it.each([
    ['not an object', 42],
    ['no version', { ...VALID, version: undefined }],
    ['a version from a newer game', { ...VALID, version: SAVE_VERSION + 1 }],
    ['an unknown zone', { ...VALID, place: { zone: 'moon', spawn: 'start' } }],
    ['an empty spawn', { ...VALID, place: { zone: 'hut', spawn: '' } }],
    ['a spawn the zone does not have', { ...VALID, place: { zone: 'hut', spawn: 'nowhere' } }],
    ['a spawn from another zone', { ...VALID, place: { zone: 'hut', spawn: 'start' } }],
    ['a morale that is not a number', { ...VALID, morale: 'high' }],
    ['a morale past the gauge', { ...VALID, morale: 1000 }],
    ['bonds that are not a list', { ...VALID, bonds: {} }],
    ['a bond of an unknown species', { ...VALID, bonds: [{ ...TAMED, species: 'cat' }] }],
    ['a bond with an unknown method', { ...VALID, bonds: [{ ...TAMED, method: 'buy' }] }],
    ['a bond without loyalty', { ...VALID, bonds: [{ ...TAMED, loyalty: undefined }] }],
    ['a bad date', { ...VALID, savedAt: 'yesterday' }],
  ])('refuses %s', (_label, raw) => {
    expect(() => parseSave(raw, CATALOG)).toThrow(SaveError);
  });

  it('refuses a file that is not JSON', () => {
    expect(() => fromFileText('{ oops', CATALOG)).toThrow(SaveError);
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
