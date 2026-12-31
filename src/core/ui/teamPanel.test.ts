import { describe, expect, it } from 'vitest';
import { SPECIES, TEAM_SIZE } from '../../../data/combat/creatures';
import { FONTS, PANEL, TEAM_PANEL, teamStyle } from '../../../data/ui/washi';
import { TEXTS } from '../../../data/i18n/texts';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { fitText, measureText } from '../text/textLayout';
import { moveIn, teamLayout, thumbOf, windowTop } from './teamPanel';

describe('the team panel (#219)', () => {
  const ui = narrowestUi(BASE, UI_REFERENCE);
  const at = teamLayout(ui);

  it('fits the smallest interface, with a row for each of the team', () => {
    expect(at.panel.x).toBeGreaterThanOrEqual(0);
    expect(at.panel.y).toBeGreaterThanOrEqual(0);
    expect(at.panel.y + at.panel.height).toBeLessThanOrEqual(ui.height);
    expect(at.rows.team).toHaveLength(TEAM_SIZE);
    const last = at.rows.garden.at(-1);
    expect((last?.rect.y ?? 0) + (last?.rect.height ?? 0)).toBeLessThan(at.footLine.y);
  });

  it('keeps each creature in its box, clear of its name (#422)', () => {
    for (const { rect, icon, name } of [...at.rows.team, ...at.rows.garden]) {
      expect(icon.x).toBeGreaterThanOrEqual(rect.x);
      expect(icon.y).toBeGreaterThanOrEqual(rect.y);
      expect(icon.y + icon.size).toBeLessThanOrEqual(rect.y + rect.height);
      expect(icon.x + icon.size).toBeLessThanOrEqual(name.x);
    }
  });

  it('holds its texts, in every language', () => {
    for (const locale of LOCALES) {
      const t = new Translator(TEXTS, locale);
      const width = (text: string, style: { font: keyof typeof FONTS; size: number }): number =>
        measureText(text, metricsOf(style.font), style.size);
      for (const key of [
        'team.help.keys',
        'team.help.mouse',
        'team.help.touch',
        'team.joins',
        'team.leaves',
        'team.full',
        'team.shikiStays',
      ] as const) {
        expect(width(t.t(key), TEAM_PANEL.foot), key).toBeLessThanOrEqual(at.foot.width);
      }
      const row = at.rows.team[0];
      for (const { name } of Object.values(SPECIES)) {
        expect(width(t.t(name), TEAM_PANEL.name)).toBeLessThanOrEqual(row?.name.width ?? 0);
      }
      for (const how of ['shiki', 'tame', 'bind'] as const) {
        expect(width(t.t(`team.how.${how}`), TEAM_PANEL.how)).toBeLessThanOrEqual(
          row?.how.width ?? 0,
        );
      }
    }
  });

  it('moves round a list, and to the garden only if someone is there', () => {
    const counts = { team: 3, garden: 1 };
    expect(moveIn({ side: 'team', row: 2 }, 'down', counts)).toEqual({ side: 'team', row: 0 });
    expect(moveIn({ side: 'team', row: 2 }, 'right', counts)).toEqual({ side: 'garden', row: 0 });
    expect(moveIn({ side: 'team', row: 2 }, 'right', { team: 3, garden: 0 })).toEqual({
      side: 'team',
      row: 2,
    });
  });

  it('keeps the cursor in view of a long list', () => {
    expect(windowTop(0, 3, 5)).toBe(0);
    expect(windowTop(0, 7, 5)).toBe(3);
    expect(windowTop(3, 1, 5)).toBe(1);
  });

  it.each([UI_REFERENCE, ui, HUGE_UI])(
    'shows on $width×$height where a list goes on (#539)',
    (size) => {
      const { panel, turns, bars, heads, rows } = teamLayout(size);
      const { head } = teamStyle(size);
      for (const side of ['team', 'garden'] as const) {
        const bar = bars[side];
        expect(bar.x).toBeGreaterThan(
          (rows[side][0]?.rect.x ?? 0) + (rows[side][0]?.rect.width ?? 0),
        );
        expect(bar.x + bar.width).toBeLessThan(panel.x + panel.width - PANEL.border);
        for (const locale of LOCALES) {
          const says = new Translator(TEXTS, locale).t(`team.${side}`, { count: 99 });
          const end = heads[side].x + measureText(says, metricsOf(head.font), head.size);
          expect(end).toBeLessThan(turns[side].up.x);
        }
        expect(thumbOf(bar, 0, 5, 12).y).toBe(bar.y);
        const last = thumbOf(bar, 7, 5, 12);
        expect(last.y + last.height).toBe(bar.y + bar.height);
      }
    },
  );

  it('on the compact interface, shows one side at a time, scrolling down (#137)', () => {
    const small = teamLayout(HUGE_UI);
    const { foot, name, how } = teamStyle(HUGE_UI);
    expect(small.paged).toBe(true);
    expect(small.panel.x).toBeGreaterThanOrEqual(0);
    expect(small.panel.y).toBeGreaterThanOrEqual(0);
    expect(small.panel.x + small.panel.width + PANEL.shadow.x).toBeLessThanOrEqual(HUGE_UI.width);
    expect(small.panel.y + small.panel.height + PANEL.shadow.y).toBeLessThanOrEqual(HUGE_UI.height);
    for (const side of ['team', 'garden'] as const) {
      const last = small.rows[side].at(-1)?.rect;
      expect((last?.y ?? 0) + (last?.height ?? 0)).toBeLessThanOrEqual(small.footLine.y);
    }
    const row = small.rows.team[0];
    for (const locale of LOCALES) {
      const t = new Translator(TEXTS, locale);
      for (const key of [
        ...['keys', 'mouse', 'touch'].map((by) => `help.${by}`),
        'joins',
        'leaves',
        'full',
        'shikiStays',
      ]) {
        const area = { width: small.foot.width, maxLines: 2 };
        const fit = fitText(t.t(`team.${key}`), metricsOf(foot.font), foot.size, area);
        expect(fit, key).toMatchObject({ fits: true });
      }
      for (const species of Object.values(SPECIES)) {
        const wide = measureText(t.t(species.name), metricsOf(name.font), name.size);
        expect(wide).toBeLessThanOrEqual(row?.name.width ?? 0);
      }
      for (const key of ['shiki', 'tame', 'bind']) {
        const wide = measureText(t.t(`team.how.${key}`), metricsOf(how.font), how.size);
        expect(wide).toBeLessThanOrEqual(row?.how.width ?? 0);
      }
    }
  });
});
