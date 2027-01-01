import { describe, expect, it } from 'vitest';
import {
  fitText,
  measureText,
  missingChars,
  spreadText,
  wrapText,
  type FontMetrics,
} from './textLayout';

/** A toy font: every glyph 500 units wide on a 1000-unit em, a space 250. */
const MONO: FontMetrics = {
  unitsPerEm: 1000,
  advances: {
    ...Object.fromEntries([...'abcdefghijklmnopqrstuvwxyz.,!'].map((c) => [c, 500])),
    ' ': 250,
  },
};

describe('measureText', () => {
  it('adds the advances of each character at the font size', () => {
    // 3 letters × 500/1000 × 10 px = 15 px.
    expect(measureText('abc', MONO, 10)).toBe(15);
    expect(measureText('a b', MONO, 10)).toBe(12.5);
    expect(measureText('', MONO, 10)).toBe(0);
  });

  it('counts a character the font does not have as a full em, without throwing', () => {
    expect(measureText('a火', MONO, 10)).toBe(15);
  });
});

describe('missingChars', () => {
  it('lists each character the font lacks, once', () => {
    expect(missingChars('a火b火水 ', MONO)).toEqual(['火', '水']);
    expect(missingChars('abc', MONO)).toEqual([]);
  });
});

describe('wrapText', () => {
  it('keeps a short text on one line', () => {
    expect(wrapText('ab cd', MONO, 10, 100)).toEqual(['ab cd']);
  });

  it('breaks between words, never inside one', () => {
    // "aaaa" is 20 px; two words and a space are 42.5 px.
    expect(wrapText('aaaa bbbb cccc', MONO, 10, 42)).toEqual(['aaaa', 'bbbb', 'cccc']);
    expect(wrapText('aaaa bbbb cccc', MONO, 10, 42.5)).toEqual(['aaaa bbbb', 'cccc']);
  });

  it('keeps the line breaks of the text', () => {
    expect(wrapText('ab\ncd', MONO, 10, 100)).toEqual(['ab', 'cd']);
  });

  it('leaves a word wider than the box alone on its line, for fitText to catch', () => {
    expect(wrapText('a abcdefgh b', MONO, 10, 20)).toEqual(['a', 'abcdefgh', 'b']);
  });

  it('never starts a line with French closing punctuation, nor ends one with «', () => {
    // "aa" is 10 px, "aa :" 17.5 px: the colon goes down with its word.
    expect(wrapText('aa bb : cc', MONO, 10, 14)).toEqual(['aa', 'bb :', 'cc']);
    expect(wrapText('aa bb ! cc ?', MONO, 10, 14)).toEqual(['aa', 'bb !', 'cc ?']);
    expect(wrapText('aa « bb »', MONO, 10, 14)).toEqual(['aa', '« bb »']);
  });

  it('collapses runs of spaces', () => {
    expect(wrapText('ab   cd ', MONO, 10, 100)).toEqual(['ab cd']);
  });
});

describe('fitText', () => {
  it('says a text fits when its lines are few and narrow enough', () => {
    const fit = fitText('aaaa bbbb cccc', MONO, 10, { width: 42, maxLines: 3 });
    expect(fit.fits).toBe(true);
    expect(fit.lines).toHaveLength(3);
    expect(fit.width).toBe(20);
  });

  it('says it does not fit with too many lines', () => {
    expect(fitText('aaaa bbbb cccc', MONO, 10, { width: 42, maxLines: 2 }).fits).toBe(false);
  });

  it('says it does not fit when one word is wider than the box', () => {
    expect(fitText('abcdefgh', MONO, 10, { width: 20, maxLines: 9 }).fits).toBe(false);
  });
});

describe('spreadText (#616)', () => {
  /** Every character 5 px wide at 10 px, the space too. */
  const EVEN: FontMetrics = {
    unitsPerEm: 1000,
    advances: Object.fromEntries([...'ABCabcdefgh .,:!?«»…'].map((c) => [c, 500])),
  };
  const spread = (text: string, chars: number, maxLines: number): string[] =>
    spreadText(text, EVEN, 10, { width: chars * 5, maxLines });

  it('gives each sentence its line', () => {
    expect(spread('Aa bb. Bb ! Cc ?', 40, 3)).toEqual(['Aa bb.', 'Bb !', 'Cc ?']);
  });

  it('keeps together what only looks like two sentences', () => {
    expect(spread('« Aa ! » bb cc. A… aa.', 40, 3)).toEqual(['« Aa ! » bb cc.', 'A… aa.']);
  });

  it('breaks a long sentence at a pause, when that costs no line', () => {
    expect(spread('Aaaa bbbb, cc dddd eeee.', 20, 3)).toEqual(['Aaaa bbbb,', 'cc dddd eeee.']);
    // Too early a pause would leave its line nearly empty.
    expect(spread('Aa, bbbb cc dddd eeee.', 20, 3)).toEqual(['Aa, bbbb cc dddd', 'eeee.']);
  });

  it('puts short sentences together where the box is too low, then runs on', () => {
    expect(spread('Aa. Bb. Cc cc cc cc cc.', 15, 2)).toEqual(['Aa. Bb.', 'Cc cc cc cc cc.']);
    // The shortest two go together, wherever they are.
    expect(spread('Aaaa aaaa. Bb. Cc. Aaaa aaaa.', 40, 3)).toEqual([
      'Aaaa aaaa.',
      'Bb. Cc.',
      'Aaaa aaaa.',
    ]);
    const long = 'Aaaa aaaa. Bbbb bbbb. Cccc cccc.';
    expect(spread(long, 12, 2)).toEqual(wrapText(long, EVEN, 10, 60));
  });

  it('never takes more lines than the box holds, if the text fits at all', () => {
    const text = 'Aaaa aa. Bb bbbb, bb. Cc ? Aa aa aaaa !';
    for (let chars = 6; chars < 45; chars += 1) {
      const plain = wrapText(text, EVEN, 10, chars * 5);
      const lines = spread(text, chars, plain.length);
      expect(lines.length).toBeLessThanOrEqual(plain.length);
      expect(lines.join(' ')).toBe(text);
    }
  });
});
