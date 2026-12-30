import Phaser from 'phaser';
import type { Point } from '../core/ui/tap';

const REGISTRY_KEY = 'tap';

/**
 * Where a finger lands on the canvas, beside the buttons (#486): seen for one
 * frame, like the edges of an action, in the canvas's pixels.
 */
export function installTaps(game: Phaser.Game): void {
  let next: Point | null = null;
  game.canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse') return;
    const { x, y, width, height } = game.canvas.getBoundingClientRect();
    next = {
      x: ((event.clientX - x) * game.canvas.width) / width,
      y: ((event.clientY - y) * game.canvas.height) / height,
    };
  });
  game.registry.set(REGISTRY_KEY, null);
  game.events.on(Phaser.Core.Events.PRE_STEP, () => {
    // Every write to the registry tells its listeners: only when it changes.
    if (next !== null || tapOf(game) !== null) game.registry.set(REGISTRY_KEY, next);
    next = null;
  });
}

/** This frame's tap on the canvas, or null. */
export const tapOf = (owner: { readonly registry: Phaser.Data.DataManager }): Point | null =>
  (owner.registry.get(REGISTRY_KEY) as Point | null | undefined) ?? null;
