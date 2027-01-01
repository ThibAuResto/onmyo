import { describe, expect, it } from 'vitest';
import { NO_VIGIL } from '../vigil/vigil';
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
  type SavedWild,
  type SaveData,
} from './saveFormat';

const AVATAR = { name: 'Haru', look: 'short', outfit: 'sea' } as const;

type Zone = 'field' | 'hut';
type Species = 'fox' | 'owl';
type House = 'den' | 'nest';
type Duel = 'elder' | 'twin';
type Climax = 'moonlit';
type Beat = 'dusk' | 'dawn';

/** A tiny world, apart from the game's data. */
const SPAWNS: Record<Zone, readonly string[]> = { field: ['start'], hut: ['door'] };
const SHIKI: Record<House, Species> = { den: 'fox', nest: 'owl' };
const CATALOG: SaveCatalog<Zone, Species, House, Duel, Climax, Beat> = {
  moraleLimit: 100,
  isZone: (value): value is Zone => value === 'field' || value === 'hut',
  hasSpawn: (zone, spawn) => SPAWNS[zone].includes(spawn),
  isSpecies: (value): value is Species => value === 'fox' || value === 'owl',
  isHouse: (value): value is House => value === 'den' || value === 'nest',
  shikiOf: (house) => SHIKI[house],
  isDuel: (value): value is Duel => value === 'elder' || value === 'twin',
  isClimax: (value): value is Climax => value === 'moonlit',
  isAvatar: (value) => value.look === 'short',
  teamBonds: 2,
  isBeat: (value): value is Beat => value === 'dusk' || value === 'dawn',
  zoneSince: () => 1,
  speciesSince: () => 1,
  beatSince: () => 1,
  migrations: {
    // Version 1 had no house: those games joined the den.
    1: (old) => ({ ...old, version: 2, house: 'den', shiki: 'fox' }),
    // Version 2 had no duels: none was won.
    2: (old) => ({ ...old, version: 3, duels: [] }),
    // Version 3 had no lessons: those games knew both spells.
    3: (old) => ({ ...old, version: 4, spells: ['tame', 'bind'] }),
    // Version 4 had no hurt wild creatures.
    4: (old) => ({ ...old, version: 5, wilds: [] }),
    // Version 5 had no school year: those games were in year 1.
    5: (old) => ({ ...old, version: 6, year: 1 }),
    // Version 6 had no story encounters: none was ended.
    6: (old) => ({ ...old, version: 7, climaxes: [] }),
    // Version 7 kept no captured wild creature.
    7: (old) => ({ ...old, version: 8, captured: [] }),
    // Version 8 had no story beats.
    8: (old) => ({ ...old, version: 9, beats: [] }),
    // Version 9 had no team.
    9: (old) => ({ ...old, version: 10, team: [] }),
    10: (old) => ({ ...old, version: 11, avatar: AVATAR }),
    11: (old) => ({ ...old, version: 12 }),
    // Version 12 had no posts.
    12: (old) => ({ ...old, version: 13, vigil: NO_VIGIL }),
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
const HURT: SavedWild<Zone, Species> = {
  zone: 'field',
  name: 'reed-fox',
  species: 'fox',
  hp: 2.5,
  hideout: 'reeds',
};
const CAUGHT = { zone: 'field', name: 'reed-owl' } as const;
const MOONLIT = { id: 'moonlit', ending: 'repelled' } as const;
const NOW = new Date('2026-11-17T10:00:00.000Z');
const STATE = {
  morale: 10,
  bonds: [TAMED, BOUND, TAMED],
  house: 'nest',
  shiki: 'owl',
  duels: ['twin'],
  spells: ['bind'],
  wilds: [HURT],
  year: 2,
  climaxes: [MOONLIT],
  captured: [CAUGHT],
  beats: ['dusk'],
  team: [2, 0],
  avatar: AVATAR,
  vigil: NO_VIGIL,
} as const;

const VALID: SaveData<Zone, Species, House, Duel, Climax, Beat> = {
  version: SAVE_VERSION,
  savedAt: NOW.toISOString(),
  place: { zone: 'hut', spawn: 'door' },
  morale: 10,
  bonds: [TAMED, BOUND, TAMED],
  house: 'nest',
  shiki: 'owl',
  duels: ['twin'],
  spells: ['bind'],
  wilds: [HURT],
  year: 2,
  climaxes: [MOONLIT],
  captured: [CAUGHT],
  beats: ['dusk'],
  team: [2, 0],
  avatar: AVATAR,
  vigil: NO_VIGIL,
};

describe('snapshot', () => {
  it('records where the player is, the morale, every bond, the house, the shiki, the duels and the spells', () => {
    expect(snapshot(STATE, { zone: 'hut', spawn: 'door' }, NOW)).toEqual(VALID);
  });

  it('copies the bonds: changing them later does not change a taken snapshot', () => {
    const bonds = [{ ...TAMED }];
    const state = {
      morale: 0,
      bonds,
      house: null,
      shiki: null,
      duels: [],
      spells: [],
      wilds: [],
      year: 1,
      climaxes: [],
      captured: [],
      beats: [],
      team: [],
      avatar: AVATAR,
      vigil: NO_VIGIL,
    };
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
    ['wild creatures that are not a list', { ...VALID, wilds: undefined }],
    ['a wild creature without a name', { ...VALID, wilds: [{ ...HURT, name: '' }] }],
    ['a wild creature of an unknown species', { ...VALID, wilds: [{ ...HURT, species: 'cat' }] }],
    ['a wild creature at 0 HP', { ...VALID, wilds: [{ ...HURT, hp: 0 }] }],
    [
      'a wild creature with HP that are not a number',
      { ...VALID, wilds: [{ ...HURT, hp: 'low' }] },
    ],
    ['a wild creature with a bad hideout', { ...VALID, wilds: [{ ...HURT, hideout: 3 }] }],
    ['a wild creature twice', { ...VALID, wilds: [HURT, HURT] }],
    ['no school year', { ...VALID, year: undefined }],
    ['a school year before the first', { ...VALID, year: 0 }],
    ['a school year past the seventh', { ...VALID, year: 8 }],
    ['a school year that is not whole', { ...VALID, year: 1.5 }],
    ['story encounters that are not a list', { ...VALID, climaxes: undefined }],
    ['an unknown story encounter', { ...VALID, climaxes: [{ ...MOONLIT, id: 'storm' }] }],
    ['a story encounter with no ending', { ...VALID, climaxes: [{ id: 'moonlit' }] }],
    ['a story encounter ended twice', { ...VALID, climaxes: [MOONLIT, MOONLIT] }],
    ['captured creatures that are not a list', { ...VALID, captured: undefined }],
    ['a captured creature that is not an object', { ...VALID, captured: ['reed-owl'] }],
    ['a captured creature without a name', { ...VALID, captured: [{ ...CAUGHT, name: '' }] }],
    ['a captured creature without a zone', { ...VALID, captured: [{ name: 'reed-owl' }] }],
    ['a creature captured twice', { ...VALID, captured: [CAUGHT, CAUGHT] }],
  ])('refuses %s', (_label, raw) => {
    expect(() => parseSave(raw, CATALOG)).toThrow(SaveError);
  });

  it('tells a save from a newer game apart from a damaged one', () => {
    const faultOf = (raw: unknown): unknown => {
      try {
        parseSave(raw, CATALOG);
      } catch (error) {
        return error instanceof SaveError ? error.fault : error;
      }
      return null;
    };
    expect(faultOf({ ...VALID, version: SAVE_VERSION + 1 })).toBe('newer');
    expect(faultOf({ ...VALID, morale: 'high' })).toBe('damaged');
    expect(faultOf('{ oops')).toBe('damaged');
  });

  it('reads a save from before the ceremony: no house, no shiki', () => {
    const before = { ...VALID, year: 1, house: null, shiki: null };
    expect(parseSave(before, CATALOG)).toEqual(before);
    // The ceremony is on the first evening: nobody goes on to year 2 without it.
    expect(() => parseSave({ ...before, year: 2 }, CATALOG)).toThrow('house');
  });

  it.each([
    ['place', { zoneSince: (zone: Zone) => (zone === 'hut' ? 3 : 1) }, 'zone "hut"'],
    ['creature', { speciesSince: (id: Species) => (id === 'owl' ? 3 : 1) }, 'met "owl"'],
    ['moment', { beatSince: (beat: Beat) => (beat === 'dusk' ? 3 : 1) }, 'lived "dusk"'],
  ])('refuses a %s of a later year, that the game could not draw (#590)', (_, since, why) => {
    const catalog = { ...CATALOG, ...since };
    expect(() => parseSave(VALID, catalog)).toThrow(SaveError);
    expect(() => parseSave(VALID, catalog)).toThrow(why);
    expect(parseSave({ ...VALID, year: 3 }, catalog).year).toBe(3);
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
      wilds: [],
      year: 1,
      climaxes: [],
      captured: [],
      beats: [],
      team: [],
      avatar: AVATAR,
      vigil: NO_VIGIL,
    });
  });

  it('brings a version 2 save up: no duel won yet', () => {
    const v2: Record<string, unknown> = { ...VALID, version: 2 };
    delete v2['duels'];
    expect(parseSave(v2, CATALOG)).toEqual({
      ...VALID,
      duels: [],
      spells: ['tame', 'bind'],
      wilds: [],
      year: 1,
      climaxes: [],
      captured: [],
      beats: [],
      team: [],
      avatar: AVATAR,
      vigil: NO_VIGIL,
    });
  });

  it('brings a version 3 save up: it knew both spells, from before the first lesson', () => {
    const v3: Record<string, unknown> = { ...VALID, version: 3 };
    delete v3['spells'];
    expect(parseSave(v3, CATALOG)).toEqual({
      ...VALID,
      spells: ['tame', 'bind'],
      wilds: [],
      year: 1,
      climaxes: [],
      captured: [],
      beats: [],
      team: [],
      avatar: AVATAR,
      vigil: NO_VIGIL,
    });
  });

  it('brings a version 4 save up: no wild creature was hurt yet', () => {
    const v4: Record<string, unknown> = { ...VALID, version: 4 };
    delete v4['wilds'];
    expect(parseSave(v4, CATALOG)).toEqual({
      ...VALID,
      wilds: [],
      year: 1,
      climaxes: [],
      captured: [],
      beats: [],
      team: [],
      avatar: AVATAR,
      vigil: NO_VIGIL,
    });
  });

  it('brings a version 5 save up: it was in year 1', () => {
    const v5: Record<string, unknown> = { ...VALID, version: 5 };
    delete v5['year'];
    expect(parseSave(v5, CATALOG)).toEqual({
      ...VALID,
      year: 1,
      climaxes: [],
      captured: [],
      beats: [],
      team: [],
      avatar: AVATAR,
      vigil: NO_VIGIL,
    });
  });

  it('brings a version 6 save up: no story encounter was ended yet', () => {
    const v6: Record<string, unknown> = { ...VALID, version: 6 };
    delete v6['climaxes'];
    expect(parseSave(v6, CATALOG)).toEqual({
      ...VALID,
      climaxes: [],
      captured: [],
      beats: [],
      team: [],
      avatar: AVATAR,
      vigil: NO_VIGIL,
    });
  });

  it('brings a version 7 save up: it kept no captured wild creature (#174)', () => {
    const v7: Record<string, unknown> = { ...VALID, version: 7 };
    delete v7['captured'];
    expect(parseSave(v7, CATALOG)).toEqual({
      ...VALID,
      captured: [],
      beats: [],
      team: [],
      avatar: AVATAR,
      vigil: NO_VIGIL,
    });
  });

  it('drops a captured wild creature of a zone the game no longer has, rather than the save', () => {
    const gone = { ...VALID, captured: [{ ...CAUGHT, zone: 'moon' }, CAUGHT] };
    expect(parseSave(gone, CATALOG).captured).toEqual([CAUGHT]);
  });

  it('drops a hurt wild creature of a zone the game no longer has, rather than the save', () => {
    const gone = {
      ...VALID,
      wilds: [
        { ...HURT, zone: 'moon' },
        { ...HURT, hideout: null },
      ],
    };
    expect(parseSave(gone, CATALOG).wilds).toEqual([{ ...HURT, hideout: null }]);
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

describe('the team (#219)', () => {
  it('is made of bonds of the save, each once, no more than fit', () => {
    for (const team of [[3], [-1], [0.5], ['0'], [1, 1], [0, 1, 2], 'x']) {
      expect(() => parseSave({ ...VALID, team }, CATALOG), JSON.stringify(team)).toThrow(SaveError);
    }
    expect(parseSave({ ...VALID, team: [1] }, CATALOG).team).toEqual([1]);
  });

  it('keeps the player’s character, and refuses one the game does not know', () => {
    expect(parseSave(VALID, CATALOG).avatar).toEqual(AVATAR);
    for (const avatar of [undefined, null, {}, { ...AVATAR, name: 3 }, { ...AVATAR, look: 'x' }]) {
      expect(() => parseSave({ ...VALID, avatar }, CATALOG)).toThrow(SaveError);
    }
  });
});
