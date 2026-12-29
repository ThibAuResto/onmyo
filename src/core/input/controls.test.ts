import { describe, expect, it } from 'vitest';
import { TEXTS } from '../../../data/i18n/texts';
import keyboard from '../../../data/input/keyboard.json';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { controlNameKey, mainControl } from './controls';
import { parseMapping } from './mapping';

const mapping = parseMapping(keyboard);

describe('mainControl', () => {
  it('is the first control listed for the action', () => {
    expect(mainControl(mapping, 'confirm')).toBe(keyboard.confirm[0]);
  });
});

describe('controlNameKey', () => {
  const shown = ['confirm', 'cancel', 'menu', 'move', 'run', 'reveal', 'light'] as const;
  /** The letters AZERTY moves; any other keeps its place and its name. */
  const MOVED = /^key\.(Key[AMQWZ]|Digit)/;

  it.each(shown)('%s: a key that does not move from QWERTY to AZERTY', (action) => {
    expect(controlNameKey(mapping, action)).not.toMatch(MOVED);
  });

  it.each(LOCALES)('%s: every control shown has a name', (locale) => {
    const t = new Translator(TEXTS, locale);
    for (const action of shown) {
      const key = controlNameKey(mapping, action);
      expect(t.t(key)).not.toBe(key);
    }
  });

  it.each(LOCALES)('%s: every button of the screen has a name (#486)', (locale) => {
    const t = new Translator(TEXTS, locale);
    for (const action of shown) {
      const key = controlNameKey(mapping, action, true);
      expect(t.t(key)).not.toBe(key);
    }
  });

  it('has no single name for directions that are not the arrows', () => {
    const letters = parseMapping({ ...keyboard, up: ['KeyW'] });
    expect(() => controlNameKey(letters, 'move')).toThrow(/KeyW/);
  });
});
