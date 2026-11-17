import { describe, expect, it } from 'vitest';
import { isLocale, type Locale, LOCALES, nextLocale, pickLocale } from './locale';

describe('pickLocale', () => {
  it('takes the first shipped language, on its primary subtag', () => {
    expect(pickLocale(['de-DE', 'fr-CA', 'en'])).toBe('fr');
    expect(pickLocale(['EN-us'])).toBe('en');
  });

  it('falls back to English when no language is shipped', () => {
    expect(pickLocale(['de', 'ja'])).toBe('en');
    expect(pickLocale([])).toBe('en');
  });
});

describe('nextLocale', () => {
  it('cycles through every shipped language', () => {
    const seen = new Set<string>();
    let locale: Locale = LOCALES[0];
    for (let i = 0; i < LOCALES.length; i++) {
      seen.add(locale);
      locale = nextLocale(locale);
    }
    expect(locale).toBe(LOCALES[0]);
    expect(seen.size).toBe(LOCALES.length);
  });
});

describe('isLocale', () => {
  it('accepts shipped languages only', () => {
    expect(isLocale('fr')).toBe(true);
    expect(isLocale('de')).toBe(false);
    expect(isLocale(3)).toBe(false);
  });
});
