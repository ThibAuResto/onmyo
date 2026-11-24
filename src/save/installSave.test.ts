import { fakeGame } from '../testing/fakeGame';
import { describe, expect, it, vi } from 'vitest';
import { installProgress, Progress, progressOf } from '../progress/installProgress';
import { emitBattleEnd, emitZoneChange } from '../scenes/gameEvents';
import { MemoryStore } from '../core/save/SaveStore';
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
});

describe('auto-save', () => {
  it('tells the caller when a write fails, and keeps saving afterwards', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    const put = store.put.bind(store);
    store.put = () => Promise.reject(new Error('quota'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await auto.save()).toBe(false);
    store.put = put;
    expect(await auto.save()).toBe(true);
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
  });

  it('erases the slot after a write still pending: a reload starts a new game', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    void auto.save();
    expect(await auto.erase()).toBe(true);

    const reloaded = await boot(store);
    expect(reloaded.auto.saves.loaded).toBeNull();
  });

  it('writes nothing once the slot is erased, not even on a zone change', async () => {
    const store = new MemoryStore();
    const { game, auto } = await boot(store);
    await auto.save();
    await auto.erase();
    emitZoneChange(game, { zone: 'house', spawn: 'entrance' });
    expect(await auto.save()).toBe(false);

    const reloaded = await boot(store);
    expect(reloaded.auto.saves.loaded).toBeNull();
  });

  it('tells the caller when the erase fails, and keeps the game saving', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    store.delete = () => Promise.reject(new Error('blocked'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await auto.erase()).toBe(false);
    expect(await auto.save()).toBe(true);
  });

  it('keeps a write asked while a failing erase was pending', async () => {
    const store = new MemoryStore();
    const { auto } = await boot(store);
    store.delete = () => Promise.reject(new Error('blocked'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const erased = auto.erase();
    const saved = auto.save();
    expect(await erased).toBe(false);
    expect(await saved).toBe(true);
  });

  it('starts a new game at the start point: the ceremony, with no house yet', async () => {
    const { game } = await boot(new MemoryStore());
    expect(autoSaveOf(game).place).toEqual({ zone: 'shrine', spawn: 'player' });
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
