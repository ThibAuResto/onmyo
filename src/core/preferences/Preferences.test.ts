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

describe('the text size a device starts with (#486)', () => {
  it('holds until the player chooses one', () => {
    expect(new Preferences(memoryStorage(), 'large').values.textSize).toBe('large');
    const chosen = memoryStorage('{"textSize":"normal"}');
    expect(new Preferences(chosen, 'large').values.textSize).toBe('normal');
  });
});

describe('the keyboard of a touch screen (#615)', () => {
  it('is kept until a finger takes over', () => {
    const storage = memoryStorage();
    expect(new Preferences(storage).values.keyboard).toBe(false);
    new Preferences(storage).set({ keyboard: true });
    expect(new Preferences(storage).values.keyboard).toBe(true);
    new Preferences(storage).set({ keyboard: false });
    expect(new Preferences(storage).values.keyboard).toBe(false);
  });
});

describe('the tips read', () => {
  it('keep the names they know', () => {
    expect(parsePreferences('{"tipsRead":["tap","sword",3]}').tipsRead).toEqual(['tap']);
    expect(parsePreferences('{"locale":"en","tipsRead":"tap"}')).toMatchObject({
      locale: 'en',
      tipsRead: [],
    });
  });
});

describe('a broken preference', () => {
  it('does not take the others with it', () => {
    expect(parsePreferences('{"locale":"en","musicVolume":55}')).toEqual({
      locale: 'en',
      tipsRead: [],
      musicVolume: 100,
      textSize: 'normal',
      frameRate: 120,
      keyboard: false,
    });
    expect(parsePreferences('{"locale":7,"musicVolume":0,"textSize":"large"}')).toEqual({
      locale: null,
      tipsRead: [],
      musicVolume: 0,
      textSize: 'large',
      frameRate: 120,
      keyboard: false,
    });
  });
});

describe('Preferences', () => {
  it('keeps each preference when another changes', () => {
    const storage = memoryStorage();
    new Preferences(storage).set({ musicVolume: 30 });
    new Preferences(storage).set({ locale: 'en' });
    expect(new Preferences(storage).values).toEqual({
      locale: 'en',
      tipsRead: [],
      musicVolume: 30,
      textSize: 'normal',
      frameRate: 120,
      keyboard: false,
    });
  });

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

describe('the frame rate', () => {
  it('is 120 until the player picks another, kept if valid (#89)', () => {
    expect(parsePreferences(null).frameRate).toBe(120);
    expect(parsePreferences('{"frameRate":"auto"}').frameRate).toBe('auto');
    expect(parsePreferences('{"frameRate":0}').frameRate).toBe(0);
    expect(parsePreferences('{"frameRate":90}').frameRate).toBe(120);
  });
});
