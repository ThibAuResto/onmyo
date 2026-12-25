/**
 * Every action a scene can read. Scenes never read a key, only these.
 * Gestures (tap, hold, release) are states of an action, not extra actions.
 * `debugTime` and `debugFps` act only in debug mode (`?debug` in the URL).
 */
export const ACTIONS = [
  'confirm',
  'cancel',
  'up',
  'down',
  'left',
  'right',
  'menu',
  /** Held while walking: runs (#332). Left Shift alone: Windows opens a dialog when the right one is held 8 s. */
  'run',
  /** Casts Arawa on the map, once learned (docs/spells.md). */
  'reveal',
  /** Lights Akari on the map, or puts it out. */
  'light',
  'debugTime',
  'debugFps',
] as const;

export type Action = (typeof ACTIONS)[number];

export function isAction(value: unknown): value is Action {
  return typeof value === 'string' && (ACTIONS as readonly string[]).includes(value);
}

/** What a scene may read from the input layer. */
export interface ActionReader {
  /** True during the one frame after the action went from up to down. */
  justPressed(action: Action): boolean;
  /** True during the one frame after the action went from down to up. */
  justReleased(action: Action): boolean;
  /** True while at least one control holds the action. */
  isDown(action: Action): boolean;
  /** Time (ms) the current hold started, or null if the action is up. */
  pressedAt(action: Action): number | null;
  /** How long (ms) the action has been held at `now`, or 0 if up. */
  heldMs(action: Action, now: number): number;
  /** Length (ms) of the hold that ended this frame, or 0 if none ended. */
  releasedHoldMs(action: Action): number;
  /**
   * Every edge seen this frame, in order, dated by the event time: for timing
   * that must not depend on the frame rate (gestures, #55). Valid for one frame:
   * the array is reused, emptied at the next `update` then refilled. Copy it to keep it.
   */
  edges(action: Action): readonly ActionEdge[];
}

/**
 * The action went down (`press`) or up (`release`) at `atMs`, on the events' clock.
 * Every source stamps on that one clock (DOM event time, `performance.now` base),
 * so edges of different actions can be ordered (`gridMoves`).
 */
export interface ActionEdge {
  readonly kind: 'press' | 'release';
  readonly atMs: number;
}

/** What an input source (keyboard, gamepad, touch) writes into. */
export interface ActionSink {
  /**
   * `control` names the physical control, e.g. `keyboard:KeyZ`.
   * Pressing a control that is already down does nothing.
   */
  press(action: Action, control: string, timeMs: number): void;
  release(action: Action, control: string, timeMs: number): void;
  /** Release every control whose name starts with `prefix`. */
  releaseAll(prefix: string, timeMs: number): void;
}

/** A device plugged into the input layer. Adding one never touches scenes. */
export interface InputSource {
  attach(sink: ActionSink): void;
  detach(): void;
}
