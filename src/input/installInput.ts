import Phaser from 'phaser';
import keyboardMapping from '../../data/input/keyboard.json';
import type { Translator } from '../core/i18n/Translator';
import type { Action, ActionReader, ActionSink } from '../core/input/actions';
import { ActionState } from '../core/input/ActionState';
import { controlNameKey } from '../core/input/controls';
import { parseMapping, type ControlMapping } from '../core/input/mapping';
import type { UiRect } from '../core/ui/dialogueBand';
import { KeyboardSource } from './KeyboardSource';

const REGISTRY_KEY = 'actions';
const MAPPING_KEY = 'controls';
const TOUCHED_KEY = 'touched';

/**
 * Builds the input layer once for the whole game: plugs the keyboard in,
 * and makes the frame's edges visible before any scene updates.
 * The touch buttons plug into the same state (installTouch.ts), scenes stay unchanged.
 */
export function installInput(game: Phaser.Game): void {
  const state = new ActionState();
  const mapping = parseMapping(keyboardMapping);
  const keyboard = new KeyboardSource(window, mapping);
  keyboard.attach(state);

  game.events.on(Phaser.Core.Events.PRE_STEP, () => state.update());
  game.events.once(Phaser.Core.Events.DESTROY, () => keyboard.detach());
  game.registry.set(REGISTRY_KEY, state);
  game.registry.set(MAPPING_KEY, mapping);
}

/** Where another source of actions plugs in. */
export const actionSinkOf = (game: Phaser.Game): ActionSink =>
  game.registry.get(REGISTRY_KEY) as ActionState;

/** Whether the player uses the buttons on the screen: the help names them, not the keys. */
export function setTouched(game: Phaser.Game, touched: boolean): void {
  game.registry.set(TOUCHED_KEY, touched);
}

/** Whether it does now. */
export const isTouched = (owner: { readonly registry: Phaser.Data.DataManager }): boolean =>
  owner.registry.get(TOUCHED_KEY) === true;

/** The only door from a scene (or the game) to the input: actions, never keys. */
export function actionsOf(owner: { readonly registry: Phaser.Data.DataManager }): ActionReader {
  const actions: unknown = owner.registry.get(REGISTRY_KEY);
  if (!(actions instanceof ActionState)) {
    throw new Error('Input layer missing: call installInput(game) first');
  }
  return actions;
}

/**
 * The name of the control to press for an action, in the player's language
 * (« Entrée »): for the help texts (#50), which never name a key themselves.
 */
export function controlNameOf(
  owner: { readonly registry: Phaser.Data.DataManager },
  texts: Translator,
  action: Action | 'move',
): string {
  const mapping = owner.registry.get(MAPPING_KEY) as ControlMapping | undefined;
  if (mapping === undefined) throw new Error('Input layer missing: call installInput(game) first');
  return texts.t(controlNameKey(mapping, action, isTouched(owner)));
}

const PAD_KEY = 'touch-pad';

/** Tells where the four ways stand over the canvas, in its pixels: null, off the screen. */
export const setPad = (game: Phaser.Game, where: () => UiRect | null): void =>
  void game.registry.set(PAD_KEY, where);

/** Where they stand now: what is written at the bottom left keeps beside them (#615). */
export const padOf = (owner: { readonly registry: Phaser.Data.DataManager }): UiRect | null =>
  (owner.registry.get(PAD_KEY) as (() => UiRect | null) | undefined)?.() ?? null;

const READING = 'reading';

/**
 * A page to read covers the screen (#586), until `scene` closes: the touch
 * controls nothing on it needs (the four ways, the spells) stay off its text.
 */
export function readsOn(scene: Phaser.Scene): void {
  const { events } = scene.game;
  events.emit(READING, true);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => events.emit(READING, false));
}

export const onReading = (game: Phaser.Game, tell: (reading: boolean) => void): void =>
  void game.events.on(READING, tell);
