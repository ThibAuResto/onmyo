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
type House = 'den' | 'nest';
type Duel = 'elder' | 'twin';

/** A tiny world, apart from the game's data. */
const SPAWNS: Record<Zone, readonly string[]> = { field: ['start'], hut: ['door'] };
const SHIKI: Record<House, Species> = { den: 'fox', nest: 'owl' };
const CATALOG: SaveCatalog<Zone, Species, House, Duel> = {
  moraleLimit: 100,
  isZone: (value): value is Zone => value === 'field' || value === 'hut',
  hasSpawn: (zone, spawn) => SPAWNS[zone].includes(spawn),
  isSpecies: (value): value is Species => value === 'fox' || value === 'owl',
  isHouse: (value): value is House => value === 'den' || value === 'nest',
  shikiOf: (house) => SHIKI[house],
  isDuel: (value): value is Duel => value === 'elder' || value === 'twin',
  migrations: {
    // Version 1 had no house: those games joined the den.
    1: (old) => ({ ...old, version: 2, house: 'den', shiki: 'fox' }),
    // Version 2 had no duels: none was won.
    2: (old) => ({ ...old, version: 3, duels: [] }),
    // Version 3 had no lessons: those games knew both spells.
    3: (old) => ({ ...old, version: 4, spells: ['tame', 'bind'] }),
  },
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
const STATE = {
  morale: 10,
  bonds: [TAMED, BOUND, TAMED],
  house: 'nest',
  shiki: 'owl',
  duels: ['twin'],
  spells: ['bind'],
} as const;

const VALID: SaveData<Zone, Species, House, Duel> = {
  version: SAVE_VERSION,
  savedAt: NOW.toISOString(),
  place: { zone: 'hut', spawn: 'door' },
  morale: 10,
  bonds: [TAMED, BOUND, TAMED],
  house: 'nest',
  shiki: 'owl',
  duels: ['twin'],
  spells: ['bind'],
};

describe('snapshot', () => {
  it('records where the player is, the morale, every bond, the house, the shiki, the duels and the spells', () => {
    expect(snapshot(STATE, { zone: 'hut', spawn: 'door' }, NOW)).toEqual(VALID);
  });

  it('copies the bonds: changing them later does not change a taken snapshot', () => {
    const bonds = [{ ...TAMED }];
    const state = { morale: 0, bonds, house: null, shiki: null, duels: [], spells: [] };
    const save = snapshot(state, { zone: 'field', spawn: 'start' }, NOW);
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
    ['an unknown house', { ...VALID, house: 'cave' }],
    ['no house field', { ...VALID, house: undefined }],
    ['a house without its shiki', { ...VALID, shiki: null }],
    ['a shiki of another house', { ...VALID, shiki: 'fox' }],
    ['a shiki before the ceremony', { ...VALID, house: null }],
    ['duels that are not a list', { ...VALID, duels: undefined }],
    ['an unknown duel', { ...VALID, duels: ['ghost'] }],
    ['a duel won twice', { ...VALID, duels: ['twin', 'twin'] }],
    ['spells that are not a list', { ...VALID, spells: undefined }],
    ['an unknown spell', { ...VALID, spells: ['curse'] }],
    ['a spell learned twice', { ...VALID, spells: ['bind', 'bind'] }],
  ])('refuses %s', (_label, raw) => {
    expect(() => parseSave(raw, CATALOG)).toThrow(SaveError);
  });

  it('reads a save from before the ceremony: no house, no shiki', () => {
    const before = { ...VALID, house: null, shiki: null };
    expect(parseSave(before, CATALOG)).toEqual(before);
  });

  it('brings a version 1 save up with the catalog’s steps', () => {
    const v1: Record<string, unknown> = { ...VALID, version: 1 };
    delete v1['house'];
    delete v1['shiki'];
    expect(parseSave(v1, CATALOG)).toEqual({
      ...VALID,
      house: 'den',
      shiki: 'fox',
      duels: [],
      spells: ['tame', 'bind'],
    });
  });

  it('brings a version 2 save up: no duel won yet', () => {
    const v2: Record<string, unknown> = { ...VALID, version: 2 };
    delete v2['duels'];
    expect(parseSave(v2, CATALOG)).toEqual({ ...VALID, duels: [], spells: ['tame', 'bind'] });
  });

  it('brings a version 3 save up: it knew both spells, from before the first lesson', () => {
    const v3: Record<string, unknown> = { ...VALID, version: 3 };
    delete v3['spells'];
    expect(parseSave(v3, CATALOG)).toEqual({ ...VALID, spells: ['tame', 'bind'] });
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
