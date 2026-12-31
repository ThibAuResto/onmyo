import { describe, expect, it } from 'vitest';
import { DIALOGUE_BAND, READABILITY } from '../../../data/ui/washi';
import { breath, choicePanel, dialogueBand } from './dialogueBand';

const UI = { width: 640, height: 360 };

describe('a speaker with a portrait (#42)', () => {
  const ui = { width: 480, height: 270 };
  const bare = dialogueBand(ui, 60);
  const layout = dialogueBand(ui, 60, 38);

  it('frames it on the left of the band, its foot on the top border', () => {
    expect(bare.portrait).toBeNull();
    const { frame, image } = layout.portrait ?? { frame: bare.band, image: bare.band };
    expect(frame.x).toBe(layout.band.x);
    expect(frame.y + frame.height).toBe(layout.band.y + 1);
    expect(frame.y).toBeGreaterThan(0);
    expect(image).toEqual({ x: frame.x + 3, y: frame.y + 3, width: 38, height: 38 });
    expect(frame.width).toBe(44);
  });

  it('moves the name tab clear of it, and nothing else', () => {
    const frame = layout.portrait?.frame ?? bare.band;
    expect(layout.name.x).toBeGreaterThan(frame.x + frame.width);
    expect({ ...layout, name: bare.name, portrait: null }).toEqual(bare);
  });
});

describe('choicePanel', () => {
  const band = dialogueBand(UI, 60);
  const { rowHeight, rowGap, padX, pad, cursor } = DIALOGUE_BAND.choices;
  const { panel, rows } = choicePanel(DIALOGUE_BAND, band, [100, 180, 140]);

  it('is as wide as the widest answer, one row per answer', () => {
    expect(panel.width).toBe(180 + 2 * (padX + pad));
    expect(panel.height).toBe(3 * rowHeight + 2 * (rowGap + pad));
    expect(rows).toHaveLength(3);
  });

  it('sits flush with the band’s right edge, above the name tab', () => {
    expect(panel.x + panel.width).toBe(band.band.x + band.band.width);
    expect(panel.y + panel.height).toBeLessThan(band.name.y);
  });

  it('makes each answer a button, its text right of its cursor (#539)', () => {
    for (const row of rows) {
      const { x, y, width, height } = row.rect;
      expect(x + cursor / 2).toBeLessThan(row.x);
      expect(x).toBeGreaterThan(panel.x);
      expect(x + width).toBeLessThan(panel.x + panel.width);
      expect(y).toBeGreaterThan(panel.y);
      expect(y + height).toBeLessThan(panel.y + panel.height);
    }
  });
});

describe('dialogueBand', () => {
  it('spans the screen 20 px from the sides and 16 px from the bottom, 84 px high', () => {
    const band = dialogueBand(UI, 0);
    expect(band.band).toEqual({ x: 20, y: 360 - 16 - 84, width: 600, height: 84 });
  });

  it('puts the accent column on the left and the text right of it', () => {
    const { column, text } = dialogueBand(UI, 0);
    const { padLeft, padRight } = DIALOGUE_BAND;
    expect(column).toEqual({ x: 20, y: 260, width: 28, height: 84 });
    expect(text.x).toBe(20 + 28 + padLeft);
    expect(text.width).toBe(600 - 28 - padLeft - padRight);
  });

  it('keeps every text line and the triangle inside the band', () => {
    const { band, text, more } = dialogueBand(UI, 0);
    const bandBottom = band.y + band.height;
    expect(text.y + text.maxLines * text.lineHeight).toBeLessThanOrEqual(bandBottom);
    expect(more.x + more.width).toBeLessThanOrEqual(band.x + band.width);
    expect(more.y + more.height + DIALOGUE_BAND.more.sink).toBeLessThanOrEqual(bandBottom);
  });

  it('sizes the name tab to the name and lays it over the band top', () => {
    const { band, name } = dialogueBand(UI, 50);
    const tab = DIALOGUE_BAND.name;
    expect(name.width).toBe(50 + 2 * tab.padX);
    expect(name.y + name.height).toBe(band.y + tab.overlap);
    expect(name.x).toBe(band.x + DIALOGUE_BAND.column + tab.left);
  });

  it('meets the readability rules', () => {
    const { text, name } = DIALOGUE_BAND;
    for (const size of [text.size, name.size]) {
      expect(size).toBeGreaterThanOrEqual(READABILITY.minSize);
    }
    expect(text.lineHeight / text.size).toBeGreaterThanOrEqual(READABILITY.minLineHeight);
  });

  it('lands on whole interface pixels on a narrow screen', () => {
    const band = dialogueBand({ width: 480, height: 270 }, 37.4);
    for (const rect of [band.band, band.column, band.name, band.text, band.more]) {
      for (const value of Object.values(rect)) expect(Number.isInteger(value)).toBe(true);
    }
  });
});

describe('breath', () => {
  it('starts at rest, is faintest and lowest halfway, and back after a period', () => {
    expect(breath(0, 2, 0.5, 2)).toEqual({ alpha: 1, sink: 0 });
    expect(breath(1, 2, 0.5, 2)).toEqual({ alpha: 0.5, sink: 2 });
    const after = breath(2, 2, 0.5, 2);
    expect(after.alpha).toBeCloseTo(1);
    expect(after.sink).toBe(0);
  });

  it('stays between faint and full, on whole pixels', () => {
    for (let t = 0; t < 5; t += 0.1) {
      const { alpha, sink } = breath(t, 1.2, 0.55, 2);
      expect(alpha).toBeGreaterThanOrEqual(0.55 - 1e-9);
      expect(alpha).toBeLessThanOrEqual(1 + 1e-9);
      expect(Number.isInteger(sink)).toBe(true);
    }
  });
});
