import { describe, expect, it, vi } from 'vitest';
import { Translator } from './Translator';

const texts = {
  fr: { npc: { greet: 'Bonjour, {{name}} !' }, onlyFr: 'seul' },
  en: { npc: { greet: 'Hello, {{name}}!' } },
};

describe('Translator', () => {
  it('reads nested keys in the current language, with values put in', () => {
    const translator = new Translator(texts, 'fr');
    expect(translator.locale).toBe('fr');
    expect(translator.t('npc.greet', { name: 'Kenji' })).toBe('Bonjour, Kenji !');
  });

  it('does not escape values: texts go to a canvas, not HTML', () => {
    const translator = new Translator(texts, 'en');
    expect(translator.t('npc.greet', { name: '<Aki & Ren>' })).toBe('Hello, <Aki & Ren>!');
  });

  it('switches language at once and tells listeners', () => {
    const translator = new Translator(texts, 'fr');
    const listener = vi.fn();
    translator.onChange(listener);

    translator.setLocale('en');

    expect(translator.locale).toBe('en');
    expect(translator.t('npc.greet', { name: 'Kenji' })).toBe('Hello, Kenji!');
    expect(listener).toHaveBeenCalledExactlyOnceWith('en');
  });

  it('stays quiet when the language does not change', () => {
    const translator = new Translator(texts, 'fr');
    const listener = vi.fn();
    translator.onChange(listener);
    translator.setLocale('fr');
    expect(listener).not.toHaveBeenCalled();
  });

  it('stops telling a listener that unsubscribed', () => {
    const translator = new Translator(texts, 'fr');
    const listener = vi.fn();
    translator.onChange(listener)();
    translator.setLocale('en');
    expect(listener).not.toHaveBeenCalled();
  });

  it('falls back to English, then to the key, when a text is missing', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const translator = new Translator(texts, 'en');
    expect(translator.t('onlyFr')).toBe('onlyFr');
    const fr = new Translator({ fr: {}, en: { a: 'A' } }, 'fr');
    expect(fr.t('a')).toBe('A');
  });

  it('warns once about a key no language has, not about a fallback', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fr = new Translator({ fr: {}, en: { a: 'A' } }, 'fr');
    fr.t('a');
    expect(warn).not.toHaveBeenCalled();
    fr.t('nowhere');
    fr.t('nowhere');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.join(' ')).toContain('nowhere');
  });

  it('shows the key, with a warning, for a key naming a group of texts', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const translator = new Translator(texts, 'en');
    expect(translator.t('npc')).toBe('npc');
    translator.t('npc');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.join(' ')).toContain('npc');
  });
});
