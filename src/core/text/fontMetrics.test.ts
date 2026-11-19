import { describe, expect, it } from 'vitest';
import { TYPES } from '../../../data/combat/types';
import { TEXTS } from '../../../data/i18n/texts';
import { FONTS, type WashiFont } from '../../../data/ui/washi';
import { metricsOf } from './fontMetrics';
import { missingChars } from './textLayout';

/** Every string a player can read, in both languages. */
function playerTexts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (value !== null && typeof value === 'object') return Object.values(value).flatMap(playerTexts);
  return [];
}

// The committed subsets must hold what the game shows: a text or a type added
// without `bun run fonts:subset` fails here, not as a blank in the game.
describe('the font subsets', () => {
  const allTexts = playerTexts(TEXTS).join('');

  for (const font of Object.keys(FONTS) as WashiFont[]) {
    it(`${font} has a glyph for every player text`, () => {
      expect(missingChars(allTexts, metricsOf(font))).toEqual([]);
    });
  }

  it('Shippori Mincho has every type kanji', () => {
    const kanji = Object.values(TYPES)
      .map((type) => type.kanji)
      .join('');
    expect(missingChars(kanji, metricsOf('title'))).toEqual([]);
  });

  it('Zen Maru Gothic digits all have the same width', () => {
    for (const font of ['text', 'strong'] as const) {
      const widths = new Set([...'0123456789'].map((d) => metricsOf(font).advances[d]));
      expect(widths.size).toBe(1);
    }
  });
});
