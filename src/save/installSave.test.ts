import { fakeGame } from '../testing/fakeGame';
import { describe, expect, it, vi } from 'vitest';
import { installProgress, Progress, progressOf } from '../progress/installProgress';
import { emitBattleEnd, emitZoneChange } from '../scenes/gameEvents';
import { MemoryStore } from '../core/save/SaveStore';
import { SAVE_VERSION } from '../core/save/saveFormat';
import { Saves } from '../core/save/Saves';
import { parseGameSave } from './gameSave';
import { autoSaveOf, installSave, openSaves, withTimeout } from './installSave';

/** Boots a game on `store` the way main.ts does. */
async function boot(store: MemoryStore) {
  const game = fakeGame();
  const saves = await Saves.open(store, parseGameSave);
  const progress = saves.loaded === null ? new Progress() : Progress.restore(saves.loaded);
  installProgress(game, progress);
  return { game, auto: installSave(game, saves, progress) };
}

describe('withTimeout', () => {
  it('passes the value through when it comes in time', async () => {
    await expect(withTimeout(Promise.resolve(3), 50)).resolves.toBe(3);
  });

  it('gives up on a promise that never settles', async () => {
    await expect(withTimeout(new Promise(() => {}), 10)).rejects.toThrow(/No answer/);
  });
});

describe('openSaves', () => {
  it('falls back on saves for this page only, and says so, without IndexedDB', async () => {
    // Node has no IndexedDB: the same path as a browser that refuses it.
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const opened = await openSaves(50);
    expect(opened.volatile).toBe(true);
    expect(opened.saves.loaded).toBeNull();
  });

  it('leaves the slot to the tab that plays it when the store answers too late', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const store = new MemoryStore();
    const { auto } = await boot(store);
    let answer = (): void => {};
    const late = new Promise<MemoryStore>((resolve) => (answer = () => resolve(store)));
    expect((await openSaves(5, () => late)).volatile).toBe(true);
    answer();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(await auto.save()).toBe('saved');
  });
});

describe('auto-save', () => {
  it('says a write landed once, and never while a reload loses it (#341)', async () => {
    const { game, auto } = await boot(new MemoryStore());
    expect(auto.takeWritten()).toBe(false);
    await auto.save();
    expect([auto.takeWritten(), auto.takeWritten()]).toEqual([true, false]);
    const { saves } = auto;
    const lost = installSave(game, saves, progressOf(game), { volatile: true });
    await lost.save();
    expect(lost.takeWritten()).toBe(false);
  });

  it('tells the caller when a write fails, and keeps saving afterwards', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    const put = store.put.bind(store);
    store.put = () => Promise.reject(new Error('quota'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    auto.takeWritten();
    expect(await auto.save()).toBe('failed');
    expect(auto.takeWritten()).toBe(false);
    store.put = put;
    expect(await auto.save()).toBe('saved');
  });

  it('warns the player while the last write failed, until one lands again', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    expect(auto.warning()).toBeNull();
    const put = store.put.bind(store);
    store.put = () => Promise.reject(new Error('quota'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await auto.save();
    expect(auto.warning()).toBe('save.failing');
    // The world says it once, not at each door.
    expect(auto.notice()).toBe('save.failing');
    await auto.save();
    expect(auto.notice()).toBeNull();
    store.put = put;
    await auto.save();
    expect(auto.warning()).toBeNull();
  });

  it('always warns the player when the saves only live in this page', async () => {
    const game = fakeGame();
    const saves = await Saves.open(new MemoryStore(), parseGameSave);
    const progress = new Progress();
    installProgress(game, progress);
    const auto = installSave(game, saves, progress, { volatile: true });
    await auto.save();
    expect(auto.warning()).toBe('save.volatile');
    expect(auto.notice()).toBe('save.volatile');
    expect(auto.notice()).toBeNull();
  });

  it('erases the slot after a write still pending: a reload starts a new game', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    void auto.save();
    expect(await auto.erase()).not.toBeNull();

    const reloaded = await boot(store);
    expect(reloaded.auto.saves.loaded).toBeNull();
  });

  it('writes nothing once the slot is erased, not even on a zone change', async () => {
    const store = new MemoryStore();
    const { game, auto } = await boot(store);
    await auto.save();
    await auto.erase();
    emitZoneChange(game, { zone: 'house', spawn: 'entrance' });
    expect(await auto.save()).toBe('refused');

    const reloaded = await boot(store);
    expect(reloaded.auto.saves.loaded).toBeNull();
  });

  it('puts an erased slot back on undo, and saves again', async () => {
    const store = new MemoryStore();
    const { game, auto } = await boot(store);
    await auto.save();
    const held = await store.get('slot-1');
    const undo = await auto.erase();
    emitZoneChange(game, { zone: 'house', spawn: 'entrance' });
    await undo?.();
    expect(await store.get('slot-1')).toEqual(held);
    expect(await auto.save()).toBe('saved');
    expect((await boot(store)).auto.saves.loaded?.place.zone).toBe('house');
  });

  it('stays erased when the undo fails, and lets it be tried again', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    await auto.save();
    const undo = await auto.erase();
    const put = store.put.bind(store);
    store.put = () => Promise.reject(new Error('blocked'));
    await expect(undo?.()).rejects.toThrow('blocked');
    expect(await auto.save()).toBe('refused');
    store.put = put;
    await undo?.();
    expect(await auto.save()).toBe('saved');
  });

  it('erases another slot and keeps saving the game played', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    await auto.save();
    await store.put('slot-2', await store.get('slot-1'));
    await auto.erase(2);
    expect(await store.get('slot-2')).toBeUndefined();
    expect(await auto.save()).toBe('saved');
    expect(await store.get('slot-1')).toBeDefined();
  });

  it('tells the caller when the erase fails, and keeps the game saving', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    store.delete = () => Promise.reject(new Error('blocked'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await auto.erase()).toBeNull();
    expect(await auto.save()).toBe('saved');
  });

  it('keeps a write asked while a failing erase was pending', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    store.delete = () => Promise.reject(new Error('blocked'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const erased = auto.erase();
    const saved = auto.save();
    expect(await erased).toBeNull();
    expect(await saved).toBe('saved');
  });

  it.each([
    ['damaged', { version: 1, garbage: true }, 'save.lockedDamaged'],
    ['newer', { version: SAVE_VERSION + 1 }, 'save.lockedNewer'],
  ] as const)('never writes over a %s slot, and warns the player', async (_fault, raw, warning) => {
    const store = new MemoryStore();
    await store.put('slot-1', raw);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { game, auto } = await boot(store);
    expect(auto.saves.loaded).toBeNull();
    emitZoneChange(game, { zone: 'house', spawn: 'entrance' });
    emitBattleEnd(game, { outcome: 'captured' });
    expect(await auto.save()).toBe('refused');
    expect(await store.get('slot-1')).toEqual(raw);
    expect(auto.warning()).toBe(warning);
  });

  it('tells the world once, at boot, that the slot is locked', async () => {
    const store = new MemoryStore();
    await store.put('slot-1', { version: SAVE_VERSION + 1 });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { auto } = await boot(store);
    expect(auto.notice()).toBe('save.lockedNewer');
    expect(auto.notice()).toBeNull();
    expect((await boot(new MemoryStore())).auto.notice()).toBeNull();
  });

  it('imports after the writes still pending: none puts the old game back', async () => {
    const store = new MemoryStore();
    await store.put('slot-1', { version: SAVE_VERSION + 1 });
    const { auto } = await boot(store);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const imported = { ...auto.current(), morale: 7 };
    const before = auto.save();
    await auto.bring(1, imported);
    expect(await before).toBe('refused');
    expect((await boot(store)).auto.saves.loaded).toEqual(imported);
  });

  it('writes an import last, after a write asked just before it', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    const imported = { ...auto.current(), morale: 9 };
    void auto.save();
    await auto.bring(1, imported);
    expect((await boot(store)).auto.saves.loaded?.morale).toBe(9);
  });

  it('saves again once the locked slot is erased', async () => {
    const store = new MemoryStore();
    await store.put('slot-1', { version: 1, garbage: true });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { auto } = await boot(store);
    expect(await auto.erase()).not.toBeNull();
    expect(auto.saves.locked).toBeNull();
    const reloaded = await boot(store);
    expect(reloaded.auto.warning()).toBeNull();
    expect(await reloaded.auto.save()).toBe('saved');
  });

  it('brings a game into another slot, and leaves the one played alone (#582)', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    await auto.save();
    const played = await store.get('slot-1');
    await auto.bring(3, { ...auto.current(), year: 4, house: 'ardemont', shiki: 'aobi' });
    expect(await store.get('slot-1')).toEqual(played);
    // The next page load plays it.
    expect((await Saves.open(store, parseGameSave)).loaded?.year).toBe(4);
  });

  it('knows whether this page may still write in its slot (#582)', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    await auto.save();
    expect(auto.writes).toBe(true);
    const undo = await auto.erase(1);
    expect(auto.writes).toBe(false);
    await undo?.();
    expect(auto.writes).toBe(true);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await store.put('slot-1', { version: SAVE_VERSION + 1 });
    expect((await boot(store)).auto.writes).toBe(false);
  });

  it('starts a new game at the start point: the port, with no house yet', async () => {
    const { game } = await boot(new MemoryStore());
    expect(autoSaveOf(game).place).toEqual({ zone: 'port', spawn: 'pier' });
    expect(autoSaveOf(game).current()).toMatchObject({ house: null, shiki: null });
  });

  it('saves on a zone change: a reload comes back to that door', async () => {
    const store = new MemoryStore();
    const { game, auto } = await boot(store);
    emitZoneChange(game, { zone: 'house', spawn: 'entrance' });
    await auto.save();

    const reloaded = await boot(store);
    expect(reloaded.auto.place).toEqual({ zone: 'house', spawn: 'entrance' });
  });

  it('saves after a fight: a reload keeps the creature captured', async () => {
    const store = new MemoryStore();
    const { game, auto } = await boot(store);
    progressOf(game).record({
      species: 'takoro',
      method: 'tame',
      morale: 10,
      loyalty: 1,
      mayTurnDark: false,
    });
    emitBattleEnd(game, { outcome: 'captured' });
    await auto.save();

    const reloaded = await boot(store);
    const progress = progressOf(reloaded.game);
    expect(progress.bonds.map((b) => b.species)).toEqual(['takoro']);
    expect(progress.morale.value).toBe(10);
  });
});

describe('two tabs on the same slot (#162)', () => {
  it('keeps the game of the last tab opened, and tells the other', async () => {
    const store = new MemoryStore();
    const old = await boot(store);
    expect(await old.auto.save()).toBe('saved');
    const fresh = await boot(store);
    emitZoneChange(fresh.game, { zone: 'house', spawn: 'entrance' });
    expect(await fresh.auto.save()).toBe('saved');

    expect(await old.auto.save()).toBe('refused');
    expect(old.auto.warning()).toBe('save.lockedTaken');
    expect(old.auto.notice()).toBe('save.lockedTaken');
    expect(old.auto.notice()).toBeNull();
    expect(fresh.auto.warning()).toBeNull();
    expect((await boot(store)).auto.saves.loaded?.place.zone).toBe('house');
  });

  it('finds out as soon as the player is back on the old tab', async () => {
    const store = new MemoryStore();
    const old = await boot(store);
    await old.auto.check();
    expect(old.auto.warning()).toBeNull();
    await boot(store);
    old.game.events.emit('focus');
    await old.auto.check();
    expect(old.auto.notice()).toBe('save.lockedTaken');
  });

  it('leaves two tabs on two slots alone', async () => {
    const store = new MemoryStore();
    const one = await boot(store);
    const two = await boot(store);
    await two.auto.saves.choose(2);
    // Slot 1 was taken when the second tab opened: taken back from the menu.
    await one.auto.saves.choose(1);
    expect(await one.auto.save()).toBe('saved');
    expect(await two.auto.save()).toBe('saved');
  });

  it('does not bring back a game another tab deleted', async () => {
    const store = new MemoryStore();
    const player = await boot(store);
    await player.auto.save();
    const other = await boot(store);
    await player.auto.saves.choose(1);
    await other.auto.saves.choose(2);
    const undo = await other.auto.erase(1);
    expect(await player.auto.save()).toBe('refused');
    expect(await store.get('slot-1')).toBeUndefined();

    await undo?.();
    expect(await store.get('slot-1')).toBeDefined();
  });

  it('does not undo a deletion over a game started there since', async () => {
    const store = new MemoryStore();
    const first = await boot(store);
    await first.auto.save();
    await first.auto.saves.choose(2);
    const undo = await first.auto.erase(1);
    const other = await boot(store);
    await other.auto.saves.choose(1);
    await other.auto.save();
    const started = await store.get('slot-1');
    await expect(undo?.()).rejects.toThrow(/taken/);
    expect(await store.get('slot-1')).toEqual(started);
  });

  it('starts a new game over another, and leaves nothing of the old one (#271)', async () => {
    const store = new MemoryStore();
    const { game, auto } = await boot(store);
    emitZoneChange(game, { zone: 'house', spawn: 'entrance' });
    progressOf(game).morale.shift(20);
    await auto.save();
    const avatar = { ...progressOf(game).avatar, name: 'Mio' };
    await auto.startNew(1, avatar);

    const reloaded = await boot(store);
    expect(reloaded.auto.place).toEqual({ zone: 'port', spawn: 'pier' });
    expect(reloaded.auto.current()).toMatchObject({ morale: 0, house: null, avatar });
  });
});
