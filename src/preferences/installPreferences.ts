import type Phaser from 'phaser';
import { isTouchFirst } from '../input/touchFirst';
import { Preferences, type PreferenceStorage } from '../core/preferences/Preferences';

const REGISTRY_KEY = 'preferences';

/** Reads the player's preferences and shares them with every scene. Call before installI18n. */
export function installPreferences(game: Phaser.Game): Preferences {
  const preferences = new Preferences(browserStorage(), isTouchFirst() ? 'large' : undefined);
  game.registry.set(REGISTRY_KEY, preferences);
  return preferences;
}

export function preferencesOf(owner: { readonly registry: Phaser.Data.DataManager }): Preferences {
  const preferences: unknown = owner.registry.get(REGISTRY_KEY);
  if (!(preferences instanceof Preferences)) {
    throw new Error('Preferences missing: call installPreferences(game) first');
  }
  return preferences;
}

/** `localStorage`, or null where the browser refuses even to name it. */
function browserStorage(): PreferenceStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
