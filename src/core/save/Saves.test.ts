import { describe, expect, it, vi } from 'vitest';
import { NO_VIGIL } from '../vigil/vigil';
import { parseSave, SAVE_VERSION, type SaveCatalog, type SaveData } from './saveFormat';
import { MemoryStore } from './SaveStore';
import { Saves, SlotLockedError } from './Saves';

const AVATAR = { name: 'Haru', look: 'short', outfit: 'sea' } as const;

type Zone = 'outdoor' | 'house';

/** A tiny world, apart from the game's data. */
const CATALOG: SaveCatalog<Zone, 'fox'> = {
  moraleLimit: 100,
  isZone: (value): value is Zone => value === 'outdoor' || value === 'house',
  hasSpawn: (zone, spawn) => spawn === (zone === 'house' ? 'entrance' : 'player'),
  isSpecies: (value): value is 'fox' => value === 'fox',
  isHouse: (value): value is string => value === 'den',
  shikiOf: () => 'fox',
  isDuel: (value): value is string => value === 'elder',
  isClimax: (value): value is string => value === 'moonlit',
  isAvatar: (value) => value.look === 'short',
  teamBonds: 3,
  isBeat: (value): value is string => value === 'moonlit',
  zoneSince: () => 1,
  speciesSince: () => 1,
  beatSince: () => 1,
  migrations: {},
};
const parse = (raw: unknown) => parseSave(raw, CATALOG);

function saveAt(zone: Zone, morale = 0): SaveData<Zone, 'fox'> {
  return {
    version: SAVE_VERSION,
    savedAt: '2026-11-17T10:00:00.000Z',
    place: zone === 'house' ? { zone, spawn: 'entrance' } : { zone, spawn: 'player' },
    morale,
    bonds: [],
    house: 'den',
    shiki: 'fox',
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
}

describe('Saves', () => {
  it('starts a new game in slot 1 when nothing was ever saved', async () => {
    const saves = await Saves.open(new MemoryStore(), parse);
    expect(saves.slot).toBe(1);
    expect(saves.loaded).toBeNull();
  });

  it('finds the game again after a reload', async () => {
    const store = new MemoryStore();
    const first = await Saves.open(store, parse);
    await first.write(saveAt('house', 10));

    const reloaded = await Saves.open(store, parse);
    expect(reloaded.loaded).toEqual(saveAt('house', 10));
  });

  it('keeps the chosen slot across reloads, and each slot apart', async () => {
    const store = new MemoryStore();
    const saves = await Saves.open(store, parse);
    await saves.write(saveAt('outdoor'));
    await saves.choose(3);
    await saves.write(saveAt('house'));

    const reloaded = await Saves.open(store, parse);
    expect(reloaded.slot).toBe(3);
    expect(reloaded.loaded?.place.zone).toBe('house');
    const slots = await reloaded.slots();
    expect(slots.map((s) => s.save?.place.zone ?? null)).toEqual(['outdoor', null, 'house']);
  });

  it('flags a damaged slot instead of loading it', async () => {
    const store = new MemoryStore();
    await store.put('slot-2', { version: 1, garbage: true });
    await store.put('current-slot', 2);

    const saves = await Saves.open(store, parse);
    expect(saves.slot).toBe(2);
    expect(saves.loaded).toBeNull();
    expect((await saves.slots())[1]).toEqual({ slot: 2, save: null, fault: 'damaged' });
  });

  it.each([
    ['damaged', { version: 1, garbage: true }],
    ['damaged', '{ oops'],
    ['damaged', null],
    ['newer', { ...saveAt('house'), version: SAVE_VERSION + 1 }],
  ] as const)('locks a %s current slot: no write replaces it (%j)', async (fault, raw) => {
    const store = new MemoryStore();
    await store.put('slot-1', raw);
    const saves = await Saves.open(store, parse);
    expect(saves.locked).toBe(fault);
    expect((await saves.slots())[0]?.fault).toBe(fault);

    await expect(saves.write(saveAt('outdoor'))).rejects.toThrow(SlotLockedError);
    expect(await store.get('slot-1')).toEqual(raw);
  });

  it('locks a slot whose parse fails on a bug, not only on a SaveError', async () => {
    const store = new MemoryStore();
    await store.put('slot-1', saveAt('house'));
    const broken = () => {
      throw new TypeError('migration bug');
    };
    const saves = await Saves.open(store, broken);
    expect(saves.locked).toBe('damaged');
    expect((await saves.slots())[0]?.fault).toBe('damaged');
  });

  it('logs an unreadable slot when opened, not each time the menu lists it', async () => {
    const store = new MemoryStore();
    await store.put('slot-1', { version: 1, garbage: true });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const saves = await Saves.open(store, parse);
    await saves.slots();
    await saves.slots();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it('leaves an empty or readable current slot open to writes', async () => {
    const store = new MemoryStore();
    expect((await Saves.open(store, parse)).locked).toBeNull();
    await store.put('slot-1', saveAt('house'));
    const saves = await Saves.open(store, parse);
    expect(saves.locked).toBeNull();
    await saves.write(saveAt('outdoor'));
    expect((await Saves.open(store, parse)).loaded?.place.zone).toBe('outdoor');
  });

  it('replaces a locked slot with a game the player chose, and unlocks it', async () => {
    const store = new MemoryStore();
    await store.put('slot-1', { version: SAVE_VERSION + 1 });
    await (await Saves.open(store, parse)).start(1, saveAt('house'));
    const saves = await Saves.open(store, parse);
    expect(saves.locked).toBeNull();
    await saves.write(saveAt('outdoor'));
    expect((await Saves.open(store, parse)).loaded?.place.zone).toBe('outdoor');
  });

  it('unlocks a damaged slot once it is emptied', async () => {
    const store = new MemoryStore();
    await store.put('slot-1', { version: 1, garbage: true });
    const saves = await Saves.open(store, parse);
    await saves.erase();
    expect(saves.locked).toBeNull();
    await saves.write(saveAt('house'));
    expect((await Saves.open(store, parse)).loaded?.place.zone).toBe('house');
  });

  it('locks or unlocks as the chosen slot reads', async () => {
    const store = new MemoryStore();
    await store.put('slot-1', { version: 1, garbage: true });
    await store.put('slot-3', { version: SAVE_VERSION + 1 });
    const saves = await Saves.open(store, parse);
    await saves.choose(2);
    expect(saves.locked).toBeNull();
    await saves.choose(3);
    expect(saves.locked).toBe('newer');
  });

  it('stays on its slot when the chosen one cannot be read at all', async () => {
    const store = new MemoryStore();
    await store.put('slot-3', { version: SAVE_VERSION + 1 });
    const saves = await Saves.open(store, parse);
    const get = store.get.bind(store);
    store.get = () => Promise.reject(new Error('IndexedDB lost'));
    await expect(saves.choose(3)).rejects.toThrow('IndexedDB lost');
    store.get = get;
    expect(saves.slot).toBe(1);
    // Written first: opened again, the slot is no longer this page's (#162).
    await saves.write(saveAt('house'));
    expect((await Saves.open(store, parse)).slot).toBe(1);
    expect(await store.get('slot-3')).toEqual({ version: SAVE_VERSION + 1 });
  });

  it('empties the current slot: a reload starts a new game there', async () => {
    const store = new MemoryStore();
    const saves = await Saves.open(store, parse);
    await saves.choose(2);
    await saves.write(saveAt('house'));
    await saves.erase();

    const reloaded = await Saves.open(store, parse);
    expect(reloaded.slot).toBe(2);
    expect(reloaded.loaded).toBeNull();
    expect((await reloaded.slots())[1]).toEqual({ slot: 2, save: null, fault: null });
  });

  it('empties a damaged slot, leaving the others alone', async () => {
    const store = new MemoryStore();
    await store.put('slot-1', saveAt('outdoor'));
    await store.put('slot-2', { version: 1, garbage: true });
    await store.put('current-slot', 2);
    const saves = await Saves.open(store, parse);
    await saves.erase();

    const slots = await saves.slots();
    expect(slots.map((s) => [s.save?.place.zone ?? null, s.fault])).toEqual([
      ['outdoor', null],
      [null, null],
      [null, null],
    ]);
  });

  it('puts back exactly what an unreadable slot held, and its lock', async () => {
    const store = new MemoryStore();
    const held = { version: 1, garbage: true };
    await store.put('slot-1', held);
    const saves = await Saves.open(store, parse);
    const restore = await saves.erase();
    expect(saves.locked).toBeNull();
    await restore();
    expect(await store.get('slot-1')).toEqual(held);
    expect(saves.locked).toBe('damaged');
  });

  it('falls back to slot 1 when the stored slot is not one', async () => {
    const store = new MemoryStore();
    await store.put('current-slot', 7);
    expect((await Saves.open(store, parse)).slot).toBe(1);
  });

  it('gives back what an unreadable slot holds, untouched', async () => {
    const store = new MemoryStore();
    const newer = { version: SAVE_VERSION + 1, future: ['kept'] };
    await store.put('slot-2', newer);
    const saves = await Saves.open(store, parse);
    expect(await saves.raw(2)).toEqual(newer);
  });

  it('starts a new game in another slot, played from the next load on (#271)', async () => {
    const store = new MemoryStore();
    const saves = await Saves.open(store, parse);
    await saves.write(saveAt('house', 10));
    await saves.start(2, saveAt('outdoor'));
    expect(saves.slot).toBe(1);

    const reloaded = await Saves.open(store, parse);
    expect(reloaded.slot).toBe(2);
    expect(reloaded.loaded).toEqual(saveAt('outdoor'));
    expect((await reloaded.slots())[0]?.save).toEqual(saveAt('house', 10));
  });

  it('keeps the game it had when a new one cannot be written', async () => {
    const store = new MemoryStore();
    const saves = await Saves.open(store, parse);
    await saves.write(saveAt('house', 10));
    const put = store.put.bind(store);
    store.put = (key, value) =>
      key.startsWith('slot-') ? Promise.reject(new Error('quota')) : put(key, value);
    await expect(saves.start(1, saveAt('outdoor'))).rejects.toThrow('quota');
    store.put = put;
    await saves.write(saveAt('house', 20));
    expect((await Saves.open(store, parse)).loaded).toEqual(saveAt('house', 20));
  });
});
