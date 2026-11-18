import Phaser from 'phaser';
import keyboardMapping from '../../data/input/keyboard.json';
import type { ActionReader } from '../core/input/actions';
import { ActionState } from '../core/input/ActionState';
import { parseMapping } from '../core/input/mapping';
import { KeyboardSource } from './KeyboardSource';

const REGISTRY_KEY = 'actions';

/**
 * Builds the input layer once for the whole game: plugs the keyboard in,
 * and makes the frame's edges visible before any scene updates.
 * A gamepad or touch source would be attached here, scenes stay unchanged.
 */
export function installInput(game: Phaser.Game): void {
  const state = new ActionState();
  const keyboard = new KeyboardSource(window, parseMapping(keyboardMapping));
  keyboard.attach(state);

  // The frame's time is a rAF timestamp: same clock as the key events' timeStamp.
  game.events.on(Phaser.Core.Events.PRE_STEP, (time: number) => state.update(time));
  game.events.once(Phaser.Core.Events.DESTROY, () => keyboard.detach());
  game.registry.set(REGISTRY_KEY, state);
}

/** The only door from a scene (or the game) to the input: actions, never keys. */
export function actionsOf(owner: { readonly registry: Phaser.Data.DataManager }): ActionReader {
  const actions: unknown = owner.registry.get(REGISTRY_KEY);
  if (!(actions instanceof ActionState)) {
    throw new Error('Input layer missing: call installInput(game) first');
  }
  return actions;
}
