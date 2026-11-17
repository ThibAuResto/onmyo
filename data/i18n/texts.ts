import type { Locale } from '../../src/core/i18n/locale';
import type { Texts } from '../../src/core/i18n/Translator';
import en from './en.json';
import fr from './fr.json';

/** Every player-facing text, by language. Both files hold the same keys. */
export const TEXTS: Readonly<Record<Locale, Texts>> = { fr, en };
