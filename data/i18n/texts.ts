import type { Locale } from '../../src/core/i18n/locale';
import type { Texts } from '../../src/core/i18n/Translator';
import en from './en.json';
import fr from './fr.json';

/** Every player-facing text, by language. Both files hold the same keys. */
export const TEXTS: Readonly<Record<Locale, Texts>> = { fr, en };

/** Every string a player can read, in both languages, flattened. */
export function allPlayerTexts(): string[] {
  const flatten = (value: string | Texts): string[] =>
    typeof value === 'string' ? [value] : Object.values(value).flatMap(flatten);
  return Object.values(TEXTS).flatMap(flatten);
}
