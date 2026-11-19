import { describe, expect, it } from 'vitest';
import { TYPES } from '../../../data/combat/types';
import { WASHI_COLORS } from '../../../data/ui/washi';
import { contrastRatio } from './contrast';

describe('contrastRatio', () => {
  it('is 21 between black and white, whatever the order', () => {
    expect(contrastRatio(0x000000, 0xffffff)).toBeCloseTo(21, 5);
    expect(contrastRatio(0xffffff, 0x000000)).toBeCloseTo(21, 5);
  });

  it('is 1 between a colour and itself', () => {
    expect(contrastRatio(0xc23b22, 0xc23b22)).toBe(1);
  });

  it('matches the WCAG value for a known pair', () => {
    // #777777 on white: 4.48:1, just under AA.
    expect(contrastRatio(0x777777, 0xffffff)).toBeCloseTo(4.48, 2);
  });
});

// GAME_DESIGN.md §9.1, badges de type: the kanji stays readable on its tint.
describe('type badges', () => {
  for (const [id, type] of Object.entries(TYPES)) {
    it(`${id}: the kanji reads at 4.5:1 or more on its tint`, () => {
      const kanji = WASHI_COLORS[type.kanjiColor];
      expect(contrastRatio(type.color, kanji)).toBeGreaterThanOrEqual(4.5);
    });
  }
});
