import Phaser from 'phaser';
import { TEXTS } from '../../data/i18n/texts';
import { pickLocale } from '../core/i18n/locale';
import { Translator } from '../core/i18n/Translator';
import { preferencesOf } from '../preferences/installPreferences';

const REGISTRY_KEY = 'translator';

/**
 * Builds the translator once for the whole game, in the language the player
 * chose in the settings (#40, #41), else their browser's. Call after installPreferences.
 */
export function installI18n(game: Phaser.Game): void {
  const preferences = preferencesOf(game);
  const locale = preferences.values.locale ?? pickLocale(navigator.languages);
  const translator = new Translator(TEXTS, locale);
  const showLang = (): void => {
    document.documentElement.lang = translator.locale;
    document.title = translator.t('title.name');
  };
  showLang();
  translator.onChange(showLang);
  translator.onChange((chosen) => preferences.set({ locale: chosen }));
  game.registry.set(REGISTRY_KEY, translator);
}

/** The only way a scene gets a text: by key, through the translator. */
export function textsOf(owner: { readonly registry: Phaser.Data.DataManager }): Translator {
  const translator: unknown = owner.registry.get(REGISTRY_KEY);
  if (!(translator instanceof Translator)) {
    throw new Error('Texts missing: call installI18n(game) first');
  }
  return translator;
}
