import Phaser from 'phaser';
import { Wheel } from '../core/input/Wheel';
import type { Action } from '../core/input/actions';
import type { Point } from '../core/ui/tap';
import { actionSinkOf } from './installInput';
import { canvasPoint } from './installTaps';

const REGISTRY_KEY = 'mouse';
const PREFIX = 'mouse:';
/** CSS pixels it goes before it counts: a knock on the desk moves no cursor. */
const WAKE_PX = 8;

/** The mouse, for the menus (#534): its clicks are taps (installTaps.ts). */
export interface Mouse {
  /** The player holds it, not the keys: the panels show their cross, the map its menu. */
  readonly used: boolean;
  /** Where it moved to this frame, in the canvas's pixels; null if it stayed still. */
  readonly over: Point | null;
  /** Lines its wheel turned this frame, down above 0. */
  readonly lines: number;
  /** The shape of its arrow, as CSS: what lies under it asks for one, or it has none. */
  looks(cursor: string): void;
}

/** Its right button is `cancel`. Call once the canvas is there, after installInput. */
export function installMouse(game: Phaser.Game): void {
  const { canvas } = game;
  const sink = actionSinkOf(game);
  const wheel = new Wheel();
  const mouse = {
    used: false,
    over: null as Point | null,
    lines: 0,
    looks: (cursor: string): void => void (wanted = cursor),
  };
  let wanted: string | null = null;
  let next: Point | null = null;
  let from: Point | null = null;

  const use = (used: boolean): void => {
    if (!used) from = null;
    if (mouse.used === used) return;
    mouse.used = used;
    if (!used) canvas.style.cursor = '';
    // The crosses come and go: every screen draws again.
    if (game.isRunning) game.scale.refresh();
  };

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    from ??= { x: event.clientX, y: event.clientY };
    if (Math.hypot(event.clientX - from.x, event.clientY - from.y) >= WAKE_PX) use(true);
    if (mouse.used) next = canvasPoint(game, event);
  });
  canvas.addEventListener('pointerdown', (event) => use(event.pointerType === 'mouse'));
  window.addEventListener('keydown', () => use(false), { capture: true });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button === 2) sink.press('cancel', `${PREFIX}right`, event.timeStamp);
  });
  window.addEventListener('mouseup', (event) => {
    if (event.button === 2) sink.release('cancel', `${PREFIX}right`, event.timeStamp);
  });
  window.addEventListener('blur', (event) => sink.releaseAll(PREFIX, event.timeStamp));
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('wheel', (event) => wheel.turn(event.deltaY, event.deltaMode), {
    passive: true,
  });

  game.registry.set(REGISTRY_KEY, mouse);
  game.events.on(Phaser.Core.Events.PRE_STEP, () => {
    mouse.over = next;
    next = null;
    mouse.lines = wheel.take();
  });
  game.events.on(Phaser.Core.Events.POST_STEP, () => {
    if (wanted !== null || mouse.over !== null) canvas.style.cursor = wanted ?? '';
    wanted = null;
  });
}

const NO_MOUSE: Mouse = { used: false, over: null, lines: 0, looks: () => undefined };

export const mouseOf = (owner: { readonly registry: Phaser.Data.DataManager }): Mouse =>
  (owner.registry.get(REGISTRY_KEY) as Mouse | undefined) ?? NO_MOUSE;

/** A click on what stands for a key: it is pressed and let go at once. */
export function press(game: Phaser.Game, action: Action): void {
  const sink = actionSinkOf(game);
  const now = performance.now();
  sink.press(action, `${PREFIX}${action}`, now);
  sink.release(action, `${PREFIX}${action}`, now);
}
