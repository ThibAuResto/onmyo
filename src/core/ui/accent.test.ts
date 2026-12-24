import { describe, expect, it } from 'vitest';
import { ACCENTS, WASHI_COLORS } from '../../../data/ui/washi';
import { accentOf } from './accent';

describe('accentOf', () => {
  it('is vermilion in year 1 and dark red in year 7, with a cream moon', () => {
    expect(accentOf(1)).toEqual({ color: ACCENTS.firstYear, moon: WASHI_COLORS.paper });
    expect(accentOf(7)).toEqual({ color: ACCENTS.lastYear, moon: WASHI_COLORS.paper });
  });

  it('darkens step by step between them', () => {
    const reds = [1, 2, 3, 4, 5, 6, 7].map((year) => accentOf(year).color >> 16);
    reds.slice(1).forEach((red, i) => expect(red).toBeLessThan(reds[i] ?? 0));
    // Year 4 is halfway: red channel (0xc2 + 0x8c) / 2 = 0xa7.
    expect(accentOf(4).color >> 16).toBe(0xa7);
  });

  it('turns moon gold with an ink moon after the light ending', () => {
    expect(accentOf(7, 'light')).toEqual({ color: ACCENTS.light, moon: WASHI_COLORS.ink });
  });

  it('turns night indigo after the dark ending', () => {
    expect(accentOf(7, 'darkness')).toEqual({ color: ACCENTS.darkness, moon: WASHI_COLORS.paper });
  });

  it('refuses a year outside 1 to 7', () => {
    expect(() => accentOf(0)).toThrow();
    expect(() => accentOf(8)).toThrow();
    expect(() => accentOf(2.5)).toThrow();
  });
});
