import Phaser from 'phaser';
import type { Point } from '../core/ui/tap';

const REGISTRY_KEY = 'pointer';

/** What the mouse or a finger did, in the canvas's pixels, in order. */
export interface PointerMove extends Point {
  /** `lost`: the browser took the finger away, nothing is let go. */
  readonly kind: 'down' | 'move' | 'up' | 'lost';
}

const NOTHING: readonly PointerMove[] = [];

/**
 * The mouse, or the first finger, for a screen where things are dragged (#533):
 * every press, move and release since the last frame. Menus that are only
 * tapped read `tapOf` instead (installTaps.ts).
 */
export function installPointer(game: Phaser.Game): void {
  let next: PointerMove[] = [];
  const seen =
    (kind: PointerMove['kind']) =>
    (event: PointerEvent): void => {
      if (!event.isPrimary || (kind === 'down' && event.button !== 0)) return;
      const { x, y, width, height } = game.canvas.getBoundingClientRect();
      const move = {
        kind,
        x: ((event.clientX - x) * game.canvas.width) / width,
        y: ((event.clientY - y) * game.canvas.height) / height,
      };
      // Of a run of moves, only the last one counts.
      if (kind === 'move' && next.at(-1)?.kind === 'move') next.pop();
      next.push(move);
    };
  game.canvas.addEventListener('pointerdown', seen('down'));
  // Let go or moved past the canvas's edge too.
  window.addEventListener('pointermove', seen('move'));
  window.addEventListener('pointerup', seen('up'));
  window.addEventListener('pointercancel', seen('lost'));
  game.registry.set(REGISTRY_KEY, NOTHING);
  game.events.on(Phaser.Core.Events.PRE_STEP, () => {
    // Every write to the registry tells its listeners: only when it changes.
    if (next.length > 0 || pointerOf(game).length > 0) {
      game.registry.set(REGISTRY_KEY, next.length > 0 ? next : NOTHING);
    }
    next = [];
  });
}

/** What the mouse or the finger did since the last frame. */
export const pointerOf = (owner: {
  readonly registry: Phaser.Data.DataManager;
}): readonly PointerMove[] =>
  (owner.registry.get(REGISTRY_KEY) as readonly PointerMove[] | undefined) ?? NOTHING;
