import { describe, expect, it } from 'vitest';
import { TYPE_CHART, TYPE_CIRCLES, TYPES, type TypeId } from '../../../data/combat/types';
import { TEXTS } from '../../../data/i18n/texts';
import { PANEL, READABILITY, typePanelStyle } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { fitText, measureText } from '../text/textLayout';
import { relationsOf, shares, TYPE_ORDER, typeLayout } from './typePanel';
import { typeLine } from './typeLine';

describe('the circles of types (docs/types.md)', () => {
  it('hold every type once, in its own circle, each beating the next', () => {
    expect([...TYPE_ORDER].sort()).toEqual(Object.keys(TYPES).sort());
    for (const circle of ['nature', 'soul'] as const) {
      const ring: readonly TypeId[] = TYPE_CIRCLES[circle];
      ring.forEach((type, i) => {
        expect(TYPES[type].circle).toBe(circle);
        expect(TYPE_CHART[type]).toContain(ring[(i + 1) % ring.length]);
      });
    }
  });

  it('tell what each type beats and fears', () => {
    expect(relationsOf('fire')).toEqual({ beats: ['forest', 'rock'], fears: ['wind', 'water'] });
    expect(relationsOf('light')).toEqual({ beats: ['spirit'], fears: ['darkness'] });
  });
});

describe.each([narrowestUi(BASE, UI_REFERENCE), HUGE_UI])('the panel on $width×$height', (ui) => {
  const p = typePanelStyle(ui);
  const at = typeLayout(ui);
  const { panel } = at;

  it('fits, its shadow included', () => {
    expect(panel.x).toBeGreaterThanOrEqual(0);
    expect(panel.y).toBeGreaterThanOrEqual(0);
    expect(panel.x + panel.width + PANEL.shadow.x).toBeLessThanOrEqual(ui.width);
    expect(panel.y + panel.height + PANEL.shadow.y).toBeLessThanOrEqual(ui.height);
  });

  it('draws an arrow for each pair of the chart, between two seals', () => {
    expect(at.arrows).toHaveLength(Object.values(TYPE_CHART).flat().length);
  });

  it('keeps each name between the lines, clear of the seals and of the other names', () => {
    for (const node of at.nodes) {
      expect(node.name.y).toBeGreaterThan(at.headerLine.y);
      expect(node.name.y + node.name.height).toBeLessThanOrEqual(at.footLine.y);
      for (const other of at.nodes) {
        if (!shares(at.paged, other.type, node.type)) continue;
        const clearOf = (x: number, y: number, w: number, h: number): boolean =>
          node.name.x + node.name.width <= x ||
          x + w <= node.name.x ||
          node.name.y + node.name.height <= y ||
          y + h <= node.name.y;
        const half = p.node / 2;
        expect(clearOf(other.at.x - half, other.at.y - half, p.node, p.node)).toBe(true);
        if (other === node) continue;
        const { x, y, width, height } = other.name;
        expect(clearOf(x, y, width, height), `${node.type} and ${other.type}`).toBe(true);
      }
    }
  });

  it.each(LOCALES)('%s: holds every text, readable', (locale) => {
    const t = new Translator(TEXTS, locale);
    expect(measureText(t.t('types.title'), metricsOf(p.title.font), p.title.size)).toBeLessThan(
      at.title.width,
    );
    for (const { type, name: box } of at.nodes) {
      const name = t.t(TYPES[type].name);
      expect(measureText(name, metricsOf(p.name.font), p.name.size)).toBeLessThanOrEqual(box.width);
      const line = typeLine(type, t);
      expect(line).not.toMatch(/types\.|type\.|\{\{/);
      const room = { width: at.foot.width, maxLines: 2 };
      expect(fitText(line, metricsOf(p.foot.font), p.foot.size, room), line).toMatchObject({
        fits: true,
      });
    }
    for (const { size } of [p.name, p.foot, p.kanji]) {
      expect(size).toBeGreaterThanOrEqual(READABILITY.minSize);
    }
  });
});
