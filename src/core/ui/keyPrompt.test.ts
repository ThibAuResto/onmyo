import { describe, expect, it } from 'vitest';
import { KEY_PROMPT, READABILITY } from '../../../data/ui/washi';
import { keyPrompt } from './keyPrompt';

const ui = { width: 480, height: 270 };
const talk = [{ key: 25.2, label: 30 }];

describe('keyPrompt', () => {
  it('sits centred over the point, on whole pixels', () => {
    const { panel } = keyPrompt(ui, talk, { x: 240, y: 135 });
    expect(Math.abs(panel.x + panel.width / 2 - 240)).toBeLessThanOrEqual(0.5);
    expect(panel.y + panel.height).toBe(135 - KEY_PROMPT.above);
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
    expect(second.labelX + 22 + KEY_PROMPT.padX).toBe(panel.x + panel.width);
  });

  it('meets the readability rules', () => {
    expect(KEY_PROMPT.cap.size).toBeGreaterThanOrEqual(READABILITY.minSize);
    expect(KEY_PROMPT.label.size).toBeGreaterThanOrEqual(READABILITY.minSize);
  });
});
