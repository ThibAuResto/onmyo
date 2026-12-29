import type { Action } from './actions';
import type { ControlMapping } from './mapping';

/** The four walking actions, shown together as one control. */
const MOVES: readonly Action[] = ['up', 'down', 'left', 'right'];
const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

/**
 * The control to show the player for an action: the first the mapping lists.
 * It must be a named key (Enter, Tab, an arrow), which sits at the same place
 * and reads the same on QWERTY and AZERTY; a test holds the data to it.
 */
export function mainControl(mapping: ControlMapping, action: Action): string {
  for (const [control, bound] of mapping) if (bound === action) return control;
  throw new Error(`No control for "${action}"`);
}

/**
 * Text key of the name of an action's main control, `move` being the four
 * directions; `touched`, that of its button on the screen (#486).
 */
export function controlNameKey(
  mapping: ControlMapping,
  action: Action | 'move',
  touched = false,
): string {
  if (touched) return `touch.${action}`;
  if (action !== 'move') return `key.${mainControl(mapping, action)}`;
  const controls = MOVES.map((move) => mainControl(mapping, move));
  if (controls.some((control) => !ARROWS.includes(control))) {
    throw new Error(`No single name for ${controls.join(', ')}`);
  }
  return 'key.arrows';
}
