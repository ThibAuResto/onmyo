import Phaser from 'phaser';
import type { Point } from '../core/ui/tap';

const REGISTRY_KEY = 'tap';

/** Where an event of the page falls, in the canvas's pixels. */
export function canvasPoint(
  { canvas }: Phaser.Game,
  event: Pick<MouseEvent, 'clientX' | 'clientY'>,
): Point {
  const { x, y, width, height } = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - x) * canvas.width) / width,
    y: ((event.clientY - y) * canvas.height) / height,
  };
}

/**
 * Where a finger lands on the canvas, beside the buttons (#486), or the mouse
 * clicks (#534): seen for one frame, like the edges of an action, in the canvas's pixels.
 */
export function installTaps(game: Phaser.Game): void {
  let next: Point | null = null;
  game.canvas.addEventListener('pointerdown', (event) => {
    if (event.button === 0) next = canvasPoint(game, event);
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
