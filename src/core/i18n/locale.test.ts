import { describe, expect, it } from 'vitest';
import { isLocale, pickLocale } from './locale';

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

describe('isLocale', () => {
  it('accepts shipped languages only', () => {
    expect(isLocale('fr')).toBe(true);
    expect(isLocale('de')).toBe(false);
    expect(isLocale(3)).toBe(false);
  });
});
