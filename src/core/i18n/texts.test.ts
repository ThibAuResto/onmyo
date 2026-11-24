import { describe, expect, it } from 'vitest';
import { DIALOGUES } from '../../../data/dialogues';
import { TEXTS } from '../../../data/i18n/texts';
import { LOCALES } from './locale';
import type { Texts } from './Translator';

// Which glyphs a text may use is checked against the real font subsets, in
// src/core/text/fontMetrics.test.ts.

/** The `{{name}}` values a text expects, sorted. */
function params(text: string): string[] {
  // `{{count, number}}` too: the name is what comes before any format.
  return [...text.matchAll(/\{\{\s*-?\s*(\w+)[^}]*\}\}/g)].map((m) => m[1] ?? '').sort();
}

/** Every leaf of a texts tree, as `dotted.key → text`. */
function flatten(texts: Texts, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(texts)) {
    const path = prefix + key;
    if (typeof value === 'string') out.set(path, value);
    else for (const [k, v] of flatten(value, `${path}.`)) out.set(k, v);
  }
  return out;
}

const flat = Object.fromEntries(LOCALES.map((l) => [l, flatten(TEXTS[l])])) as Record<
  (typeof LOCALES)[number],
  Map<string, string>
>;

describe('texts', () => {
  it('have the same keys in every language', () => {
    const [first, ...others] = LOCALES;
    for (const locale of others) {
      expect([...flat[locale].keys()].sort(), locale).toEqual([...flat[first].keys()].sort());
    }
  });

  it.each(LOCALES)('%s has no empty text', (locale) => {
    for (const [key, text] of flat[locale]) expect(text.trim(), key).not.toBe('');
  });

  it('expect the same values in every language', () => {
    const [first, ...others] = LOCALES;
    for (const locale of others) {
      for (const [key, text] of flat[first]) {
        expect(params(flat[locale].get(key) ?? ''), `${locale}: ${key}`).toEqual(params(text));
      }
    }
  });

  it.each(LOCALES)('%s covers every key a dialogue uses, answers included', (locale) => {
    for (const [id, def] of Object.entries(DIALOGUES)) {
      const choices: readonly string[] = 'choices' in def ? def.choices : [];
      for (const key of [def.speaker, ...def.lines, ...choices]) {
        expect(flat[locale].has(key), `${id}: ${key}`).toBe(true);
      }
    }
  });
});
