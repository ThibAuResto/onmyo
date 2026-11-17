import Phaser from 'phaser';
import { TEXTS } from '../../data/i18n/texts';
import { nextLocale, pickLocale } from '../core/i18n/locale';
import { Translator } from '../core/i18n/Translator';
import { actionsOf } from '../input/installInput';

const REGISTRY_KEY = 'translator';

/**
 * Builds the translator once for the whole game, in the player's browser
 * language. Call after installInput: the `language` action switches FR/EN
 * from anywhere, until a settings menu does it (#40).
 */
export function installI18n(game: Phaser.Game): void {
  const translator = new Translator(TEXTS, pickLocale(navigator.languages));
  const showLang = (): void => {
    document.documentElement.lang = translator.locale;
  };
  showLang();
  translator.onChange(showLang);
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
