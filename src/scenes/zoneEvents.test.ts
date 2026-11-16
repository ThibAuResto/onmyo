import type Phaser from 'phaser';
import { describe, expect, it } from 'vitest';
import { emitZoneChange, onZoneChange, type ZoneChange } from './zoneEvents';

/** Just enough of a Phaser.Game: its event emitter. */
function fakeGame(): Phaser.Game {
  const listeners = new Map<string, Set<(arg: unknown) => void>>();
  const events = {
    on(name: string, fn: (arg: unknown) => void) {
      listeners.set(name, (listeners.get(name) ?? new Set()).add(fn));
    },
    off(name: string, fn: (arg: unknown) => void) {
      listeners.get(name)?.delete(fn);
    },
    emit(name: string, arg: unknown) {
      for (const fn of listeners.get(name) ?? []) fn(arg);
    },
  };
  return { events } as unknown as Phaser.Game;
}

describe('zone change hook', () => {
  it('tells listeners the zone and spawn the player arrived on', () => {
    const game = fakeGame();
    const seen: ZoneChange[] = [];
    onZoneChange(game, (change) => seen.push(change));
    emitZoneChange(game, { zone: 'house', spawn: 'entrance' });
    expect(seen).toEqual([{ zone: 'house', spawn: 'entrance' }]);
  });

  it('stops telling a listener once it unsubscribes', () => {
    const game = fakeGame();
    const seen: ZoneChange[] = [];
    const off = onZoneChange(game, (change) => seen.push(change));
    off();
    emitZoneChange(game, { zone: 'outdoor', spawn: 'house-door' });
    expect(seen).toEqual([]);
  });
});
