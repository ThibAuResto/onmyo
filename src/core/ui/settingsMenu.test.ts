import { describe, expect, it } from 'vitest';
import { TEXTS } from '../../../data/i18n/texts';
import { PANEL, READABILITY, settingsStyle, type WashiFont } from '../../../data/ui/washi';
import { VOLUME } from '../audio/volume';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, TEXT_SIZES, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { fitText } from '../text/textLayout';
import type { UiRect } from './dialogueBand';
import { SETTINGS_ROWS, settingsLayout } from './settingsMenu';

/** The narrowest interface, and the compact one of the largest text size (#137). */
const INTERFACES = [narrowestUi(BASE, UI_REFERENCE), HUGE_UI];
const bottom = (r: UiRect): number => r.y + r.height;
const right = (r: UiRect): number => r.x + r.width;

function inside(inner: UiRect, outer: UiRect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    right(inner) <= right(outer) &&
    bottom(inner) <= bottom(outer)
  );
}

describe.each(INTERFACES)('settingsLayout on $width×$height', (ui) => {
  const P = settingsStyle(ui);
  const layout = settingsLayout(ui);

  it('fits the narrowest interface, its shadow included', () => {
    const { panel } = layout;
    expect(panel.x).toBeGreaterThanOrEqual(0);
    expect(panel.y).toBeGreaterThanOrEqual(0);
    expect(right(panel) + PANEL.shadow.x).toBeLessThanOrEqual(ui.width);
    expect(bottom(panel) + PANEL.shadow.y).toBeLessThanOrEqual(ui.height);
  });

  it('stacks one row per setting under the header, inside the panel', () => {
    const { panel, rows, headerLine } = layout;
    expect(rows).toHaveLength(SETTINGS_ROWS.length);
    rows.forEach(({ rect }, i) => {
      expect(inside(rect, panel)).toBe(true);
      const above =
        i === 0 ? bottom(headerLine) + P.bodyTop : bottom(rows[i - 1]?.rect ?? rect) + P.row.gap;
      expect(rect.y).toBe(above);
    });
  });

  it('keeps the label, the arrows and the value apart, in the row', () => {
    for (const { rect, label, value, arrows } of layout.rows) {
      for (const part of [label, value, arrows.left, arrows.right]) {
        expect(inside(part, rect)).toBe(true);
      }
      expect(right(label)).toBeLessThan(arrows.left.x);
      expect(right(arrows.left)).toBeLessThan(value.x);
      expect(right(value)).toBeLessThan(arrows.right.x);
    }
  });

  it('meets the readability rules', () => {
    for (const { size } of [P.header.title, P.label, P.value]) {
      expect(size).toBeGreaterThanOrEqual(READABILITY.minSize);
    }
  });
});

describe.each(INTERFACES)('the settings hold every text on $width×$height', (ui) => {
  const P = settingsStyle(ui);
  const { title, rows } = settingsLayout(ui);
  const expectOneLine = (text: string, font: WashiFont, size: number, width: number): void => {
    // A missing key comes back as itself, and would be measured in place of the text.
    expect(text).not.toMatch(/^settings\./);
    const fit = fitText(text, metricsOf(font), size, { width, maxLines: 1 });
    expect(fit, text).toMatchObject({ fits: true });
  };

  it.each(LOCALES)('%s: the title, the labels and every value', (locale) => {
    const t = new Translator(TEXTS, locale);
    expectOneLine(t.t('settings.title'), P.header.title.font, P.header.title.size, title.width);
    SETTINGS_ROWS.forEach((key, i) => {
      expectOneLine(t.t(`settings.${key}`), P.label.font, P.label.size, rows[i]?.label.width ?? 0);
    });
    for (const name of LOCALES) {
      const text = t.t(`settings.locale.${name}`);
      expectOneLine(text, P.value.font, P.value.size, rows[0]?.value.width ?? 0);
    }
    for (const text of [t.t('settings.fps.auto', { fps: 120 }), t.t('settings.fps.none')]) {
      expectOneLine(text, P.value.font, P.value.size, rows[3]?.value.width ?? 0);
    }
    for (const size of [...TEXT_SIZES, 'full']) {
      const text = t.t(`settings.size.${size}`);
      expectOneLine(text, P.value.font, P.value.size, rows[1]?.value.width ?? 0);
    }
    for (const text of [t.t('settings.volume', { percent: VOLUME.max }), t.t('settings.muted')]) {
      expectOneLine(text, P.value.font, P.value.size, rows[1]?.value.width ?? 0);
    }
  });
});
