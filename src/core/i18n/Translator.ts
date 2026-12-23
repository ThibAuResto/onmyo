import i18next, { type i18n } from 'i18next';
import { FALLBACK_LOCALE, isLocale, type Locale } from './locale';

/** Nested texts of one language, as in `data/i18n/<locale>.json`. */
export interface Texts {
  readonly [key: string]: string | Texts;
}

/** Values put into a text: `{{name}}` in the text, `{ name: 'Kenji' }` here. */
export type TextParams = Readonly<Record<string, string | number>>;

/**
 * Every player-facing text goes through here, by key (`dialogue.sensei.1`).
 * Wraps i18next (ADR 0004) so the rest of the game sees a small, stable API.
 */
export class Translator {
  private readonly i18n: i18n;
  /** Keys already warned about: one warning each, not one a frame. */
  private readonly missing = new Set<string>();
  /** The player's name: any text may call them `{{player}}`. */
  private player = '';

  constructor(texts: Readonly<Record<Locale, Texts>>, locale: Locale) {
    this.i18n = i18next.createInstance();
    void this.i18n.init({
      lng: locale,
      fallbackLng: FALLBACK_LOCALE,
      supportedLngs: Object.keys(texts),
      resources: Object.fromEntries(
        Object.entries(texts).map(([lng, translation]) => [lng, { translation }]),
      ),
      // Texts are drawn on a canvas, never parsed as HTML.
      interpolation: { escapeValue: false },
      // Inline resources: ready as soon as init returns.
      initAsync: false,
      // A key naming a group of texts, not one text: the player would read
      // i18next's debug sentence. Warn, and show the key like a missing one.
      returnedObjectHandler: (key: string) => {
        this.warnOnce(key, 'names a group of texts, not a text');
        return key;
      },
    });
  }

  get locale(): Locale {
    const lng = this.i18n.language;
    return isLocale(lng) ? lng : FALLBACK_LOCALE;
  }

  /**
   * The text for `key` in the current language; the key itself if no language
   * has it, with a warning, since the player would read the raw key.
   */
  t(key: string, params?: TextParams): string {
    const values = { player: this.player, ...params };
    const text = this.i18n.t(key, values);
    // Checked only when i18next gave the key back: one lookup per call otherwise.
    if (text === key && !this.missing.has(key) && !this.i18n.exists(key, values)) {
      this.warnOnce(key, 'is missing');
    }
    return text;
  }

  /** One warning per key, not one a frame. */
  private warnOnce(key: string, problem: string): void {
    if (this.missing.has(key)) return;
    this.missing.add(key);
    console.warn(`Text ${key} ${problem}`);
  }

  setPlayer(name: string): void {
    this.player = name;
  }

  /** Switches language now; listeners run before this returns. */
  setLocale(locale: Locale): void {
    if (locale === this.locale) return;
    void this.i18n.changeLanguage(locale);
  }

  /** Calls `listener` after each language switch. Returns a function that unsubscribes. */
  onChange(listener: (locale: Locale) => void): () => void {
    const handler = (): void => listener(this.locale);
    this.i18n.on('languageChanged', handler);
    return () => this.i18n.off('languageChanged', handler);
  }
}
