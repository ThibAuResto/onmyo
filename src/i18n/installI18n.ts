import Phaser from 'phaser';
import { TEXTS } from '../../data/i18n/texts';
import { nextLocale, pickLocale } from '../core/i18n/locale';
import { Translator } from '../core/i18n/Translator';
import { actionsOf } from '../input/installInput';
import { preferencesOf } from '../preferences/installPreferences';

const REGISTRY_KEY = 'translator';

/**
 * Builds the translator once for the whole game, in the language the player
 * chose (#41), else their browser's. Call after installPreferences and installInput: the `language` action switches FR/EN
 * from anywhere, until a settings menu does it (#40).
 */
export function installI18n(game: Phaser.Game): void {
  const preferences = preferencesOf(game);
  const locale = preferences.values.locale ?? pickLocale(navigator.languages);
  const translator = new Translator(TEXTS, locale);
  const showLang = (): void => {
    document.documentElement.lang = translator.locale;
  };
  showLang();
  translator.onChange(showLang);
  translator.onChange((chosen) => preferences.set({ locale: chosen }));
  game.registry.set(REGISTRY_KEY, translator);

  // Throws if the input layer is not installed yet. So this PRE_STEP listener
  // always comes after the input's, and reads this frame's edges.
  const actions = actionsOf(game);
  game.events.on(Phaser.Core.Events.PRE_STEP, () => {
    if (actions.justPressed('language')) translator.setLocale(nextLocale(translator.locale));
  });
}

/** The only way a scene gets a text: by key, through the translator. */
export function textsOf(scene: Phaser.Scene): Translator {
  const translator: unknown = scene.registry.get(REGISTRY_KEY);
  if (!(translator instanceof Translator)) {
    throw new Error('Texts missing: call installI18n(game) first');
  }
  return translator;
}
