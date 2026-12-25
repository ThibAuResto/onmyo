import { describe, expect, it } from 'vitest';
import { KEY_PROMPT, OBJECTIVE_NOTE, READABILITY } from '../../../data/ui/washi';
import en from '../../../data/i18n/en.json';
import fr from '../../../data/i18n/fr.json';
import { metricsOf } from '../text/fontMetrics';
import { measureText } from '../text/textLayout';
import { keyPrompt } from './keyPrompt';
import { objectiveNote } from './objectiveNote';

const ui = { width: 480, height: 270 };
const talk = [{ key: 25.2, label: 30 }];

describe('keyPrompt', () => {
  it('sits centred over the point, on whole pixels', () => {
    const { panel } = keyPrompt(ui, talk, { x: 240, y: 135 });
    expect(Math.abs(panel.x + panel.width / 2 - 240)).toBeLessThanOrEqual(0.5);
    expect(panel.y + panel.height).toBe(135 - KEY_PROMPT.above - KEY_PROMPT.tail);
    expect(Number.isInteger(panel.x) && Number.isInteger(panel.y)).toBe(true);
  });

  it('stays whole inside the screen, at its corners too', () => {
    for (const at of [
      { x: 0, y: 0 },
      { x: ui.width, y: ui.height + 50 },
    ]) {
      const { panel } = keyPrompt(ui, talk, at);
      expect(panel.x).toBeGreaterThanOrEqual(KEY_PROMPT.margin);
      expect(panel.y).toBeGreaterThanOrEqual(KEY_PROMPT.margin);
      expect(panel.x + panel.width).toBeLessThanOrEqual(ui.width - KEY_PROMPT.margin);
      expect(panel.y + panel.height).toBeLessThanOrEqual(ui.height - KEY_PROMPT.margin);
    }
  });

  it('lays several items side by side, each label right of its keycap', () => {
    const two = [...talk, { key: 14, label: 22 }];
    const { panel, items } = keyPrompt(ui, two, 'bottom');
    const [first, second] = items;
    if (first === undefined || second === undefined) throw new Error('Two items expected');
    expect(first.labelX).toBeGreaterThan(first.cap.x + first.cap.width);
    expect(second.cap.x).toBeGreaterThanOrEqual(first.labelX + 30 + KEY_PROMPT.itemGap);
    expect(second.labelX + 22 + KEY_PROMPT.padEnd).toBe(panel.x + panel.width);
  });

  it('points its tail at who it is about, never out of its own paper', () => {
    expect(keyPrompt(ui, talk, { x: 240, y: 135 }).tailX).toBe(240);
    for (const x of [0, ui.width]) {
      const { panel, tailX } = keyPrompt(ui, talk, { x, y: 135 });
      expect(tailX).toBeGreaterThan(panel.x + KEY_PROMPT.radius);
      expect(tailX).toBeLessThan(panel.x + panel.width - KEY_PROMPT.radius);
    }
    expect(keyPrompt(ui, talk, 'bottom').tailX).toBeNull();
  });

  it('keeps the spell of the corner clear of the longest objective, at the largest texts (#335)', () => {
    const small = { width: 320, height: 180 };
    const { cap, label, margin } = KEY_PROMPT;
    for (const texts of [fr, en])
      for (const [key, word] of [
        [texts.key.KeyR, texts.prompt.spell],
        [texts.key.KeyR, texts.prompt.nothing],
        [texts.key.KeyE, texts.prompt.light],
        [texts.key.KeyE, texts.prompt.lightOut],
      ] as const) {
        const widths = {
          key: measureText(key, metricsOf(cap.font), cap.size),
          label: measureText(word, metricsOf(label.font), label.size),
        };
        const { panel, tailX } = keyPrompt(small, [widths], 'corner');
        expect(tailX).toBeNull();
        expect(panel.y).toBe(margin);
        expect(panel.x + panel.width).toBe(small.width - margin);
        const note = objectiveNote([OBJECTIVE_NOTE.maxWidth]).panel;
        expect(panel.x, word).toBeGreaterThan(note.x + note.width);
      }
  });

  it('meets the readability rules', () => {
    expect(KEY_PROMPT.cap.size).toBeGreaterThanOrEqual(READABILITY.minSize);
    expect(KEY_PROMPT.label.size).toBeGreaterThanOrEqual(READABILITY.minSize);
  });
});
