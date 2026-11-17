import type Phaser from 'phaser';

/**
 * Just enough of a Phaser.Game for tests: its event emitter and its
 * registry. Only imported by tests, so never bundled.
 */
export function fakeGame(): Phaser.Game {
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
