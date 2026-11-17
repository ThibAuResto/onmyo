import type Phaser from 'phaser';
import { describe, expect, it, vi } from 'vitest';
import { installProgress, Progress, progressOf } from '../progress/installProgress';
import { emitBattleEnd, emitZoneChange } from '../scenes/gameEvents';
import { MemoryStore } from './SaveStore';
import { Saves } from './Saves';
import { autoSaveOf, installSave, withTimeout } from './installSave';

/** Just enough of a Phaser.Game: its event emitter and its registry. */
function fakeGame(): Phaser.Game {
  const listeners = new Map<string, Set<(arg: unknown) => void>>();
  const values = new Map<string, unknown>();
  return {
    events: {
      on(name: string, fn: (arg: unknown) => void) {
        listeners.set(name, (listeners.get(name) ?? new Set()).add(fn));
      },
      off(name: string, fn: (arg: unknown) => void) {
        listeners.get(name)?.delete(fn);
      },
      emit(name: string, arg: unknown) {
        for (const fn of listeners.get(name) ?? []) fn(arg);
      },
    },
    registry: {
      set: (key: string, value: unknown) => values.set(key, value),
      get: (key: string) => values.get(key),
    },
  } as unknown as Phaser.Game;
}

/** Boots a game on `store` the way main.ts does. */
async function boot(store: MemoryStore) {
  const game = fakeGame();
  const saves = await Saves.open(store);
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

  it('starts a new game at the start point', async () => {
    const { game } = await boot(new MemoryStore());
    expect(autoSaveOf(game).place).toEqual({ zone: 'outdoor', spawn: 'player' });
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
