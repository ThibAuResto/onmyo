import type Phaser from 'phaser';
import { describe, expect, it } from 'vitest';
import { installProgress, Progress, progressOf } from '../progress/installProgress';
import { emitBattleEnd, emitZoneChange } from '../scenes/gameEvents';
import { MemoryStore } from './SaveStore';
import { Saves } from './Saves';
import { autoSaveOf, installSave } from './installSave';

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

describe('auto-save', () => {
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
