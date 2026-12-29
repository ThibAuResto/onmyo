import { describe, expect, it } from 'vitest';
import en from '../../../data/i18n/en.json';
import fr from '../../../data/i18n/fr.json';
import { SAVED_SCROLL, SIGN } from '../../../data/ui/washi';
import { Translator } from '../i18n/Translator';
import { metricsOf } from '../text/fontMetrics';
import { measureText } from '../text/textLayout';
import type { UiRect } from './dialogueBand';
import { keyPrompt } from './keyPrompt';
import { savedScroll, scrollAt, WRITTEN } from './savedScroll';

const VIEWS = [
  { width: 640, height: 360 },
  { width: 480, height: 270 },
  { width: 320, height: 180 },
];

const apart = (a: UiRect, b: UiRect): boolean =>
  a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;

describe('the scroll of a saved game (#481)', () => {
  it('starts blank, is written line by line, then sealed, well before it goes', () => {
    expect(scrollAt(0)).toEqual({ lines: SAVED_SCROLL.lines.map(() => 0), seal: null });
    const { startMs, lineMs } = SAVED_SCROLL;
    const midway = scrollAt(startMs + lineMs);
    expect(midway.lines[0]).toBe(SAVED_SCROLL.lines[0]);
    expect(midway.lines[1]).toBe(0);
    expect(midway.seal).toBeNull();
    expect(scrollAt(SIGN.shownMs / 2)).toEqual(WRITTEN);
    expect(WRITTEN).toEqual({ lines: [...SAVED_SCROLL.lines], seal: 0 });
  });

  it('stays in the view, clear of the player and of the keys, in both languages', () => {
    for (const locale of ['fr', 'en'] as const) {
      const text = new Translator({ fr, en }, locale).t('save.done');
      const width = measureText(text, metricsOf(SIGN.font), SIGN.size);
      for (const ui of VIEWS) {
        const { icon, panel } = savedScroll(ui, width);
        if (panel === null) throw new Error('The first time, it says what it is');
        // As wide as the keys low on the screen ever get.
        const keys = keyPrompt(ui, [{ key: 100, label: 130 }], 'bottom').panel;
        // Drawn from the head, over its tile, down to the feet, in the middle of the view.
        const player = { x: ui.width / 2 - 16, y: ui.height / 2 - 32, width: 32, height: 48 };
        for (const part of [icon, panel]) {
          expect(part.x + part.width).toBeLessThan(ui.width);
          expect(part.y + part.height).toBeLessThan(ui.height);
          expect(apart(part, keys), `keys at ${ui.width}`).toBe(true);
          expect(apart(part, player), `player at ${ui.width}`).toBe(true);
        }
        expect(apart(icon, panel)).toBe(true);
      }
    }
  });

  it('comes alone once it has been explained', () => {
    expect(savedScroll({ width: 640, height: 360 }, null).panel).toBeNull();
  });
});
