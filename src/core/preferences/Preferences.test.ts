import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  parsePreferences,
  Preferences,
  PREFERENCES_KEY,
  type PreferenceStorage,
} from './Preferences';

function memoryStorage(text?: string): PreferenceStorage {
  const values = new Map<string, string>(text === undefined ? [] : [[PREFERENCES_KEY, text]]);
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
  };
}

afterEach(() => vi.restoreAllMocks());

describe('parsePreferences', () => {
  it('has no language until the player chooses one', () => {
    expect(parsePreferences(null).locale).toBeNull();
  });

  it.each(['not json', 'null', '3', '[]', '{"locale":"de"}', '{"locale":1}'])(
    'takes the default for %s',
    (text) => {
      expect(parsePreferences(text)).toEqual(parsePreferences(null));
    },
  );
});

describe('the tips read', () => {
  it('keep the names they know', () => {
    expect(parsePreferences('{"tipsRead":["tap","sword",3]}').tipsRead).toEqual(['tap']);
    expect(parsePreferences('{"locale":"en","tipsRead":"tap"}')).toEqual({
      locale: 'en',
      tipsRead: [],
    });
  });
});

describe('Preferences', () => {
  it('keeps the language after a reload (#41)', () => {
    const storage = memoryStorage();
    new Preferences(storage).set({ locale: 'en' });
    expect(new Preferences(storage).values.locale).toBe('en');
  });

  it('lasts for the page without storage', () => {
    const preferences = new Preferences(null);
    preferences.set({ locale: 'fr' });
    expect(preferences.values.locale).toBe('fr');
  });

  it('goes on when the browser refuses the storage', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const refuse = (): never => {
      throw new Error('denied');
    };
    const preferences = new Preferences({ getItem: refuse, setItem: refuse });
    preferences.set({ locale: 'en' });
    expect(preferences.values.locale).toBe('en');
    expect(warn).toHaveBeenCalledTimes(2);
  });
});
