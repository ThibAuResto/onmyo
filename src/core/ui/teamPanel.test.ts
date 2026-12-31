import { describe, expect, it } from 'vitest';
import { SPECIES, TEAM_SIZE } from '../../../data/combat/creatures';
import { POSTS } from '../../../data/vigil';
import { FONTS, PANEL, TEAM_PANEL, teamStyle } from '../../../data/ui/washi';
import { TEXTS } from '../../../data/i18n/texts';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { fitText, measureText } from '../text/textLayout';
import { moveIn, teamLayout, windowTop } from './teamPanel';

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
        'team.help',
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

  it('holds the posts of a vigil too, in every language (#495)', () => {
    for (const locale of LOCALES) {
      const t = new Translator(TEXTS, locale);
      const width = (text: string, style: { font: keyof typeof FONTS; size: number }): number =>
        measureText(text, metricsOf(style.font), style.size);
      const says = [
        'vigil.help',
        'vigil.nightHelp',
        'vigil.tooTired',
        'vigil.does.tame',
        'vigil.does.bind',
      ];
      for (const key of says) {
        expect(width(t.t(key), TEAM_PANEL.foot), key).toBeLessThanOrEqual(at.foot.width);
      }
      const { name, how } = at.rows.team[0] ?? { name: { width: 0 }, how: { width: 0 } };
      const posts = Object.values(POSTS).map((post) => post.name);
      const holders = Object.values(POSTS).map((post) => post.holder.name);
      for (const key of [...posts, ...holders]) {
        expect(width(t.t(key), TEAM_PANEL.name), key).toBeLessThanOrEqual(name.width);
      }
      for (const key of ['vigil.school', 'vigil.rests', ...posts]) {
        expect(width(t.t(key), TEAM_PANEL.how), key).toBeLessThanOrEqual(how.width);
      }
      for (const species of Object.values(SPECIES)) {
        for (const method of ['tame', 'bind']) {
          const text = `${species.name}, ${t.t(`vigil.how.${method}`)}`;
          expect(width(text, TEAM_PANEL.how), text).toBeLessThanOrEqual(how.width);
        }
      }
    }
  });

  it.each([
    ['full', ui],
    ['compact', HUGE_UI],
  ])('%s, sets the button of a vigil apart from the posts and the title (#530)', (_, size) => {
    const { button, rows, title, footLine, headerLine } = teamLayout(size);
    const style = teamStyle(size);
    const posts = rows.team.slice(0, Object.keys(POSTS).length).map(({ rect }) => rect);
    for (const rect of [...posts, ...rows.garden.map((row) => row.rect)]) {
      const apart =
        button.y >= rect.y + rect.height + 10 ||
        button.y + button.height <= rect.y ||
        button.x + button.width <= rect.x;
      expect(apart).toBe(true);
    }
    expect(button.y + button.height).toBeLessThanOrEqual(footLine.y);
    for (const locale of LOCALES) {
      const t = new Translator(TEXTS, locale);
      const wide = (text: string, { font, size }: typeof style.title | typeof style.name): number =>
        measureText(text, metricsOf(font), size);
      const label =
        wide(t.t('vigil.night'), style.button.text) + style.button.moon + style.button.gap;
      expect(label).toBeLessThanOrEqual(button.width - 2 * style.button.line - 8);
      if (button.y < headerLine.y) {
        expect(title.x + wide(t.t('vigil.title'), style.title)).toBeLessThan(button.x);
      }
      const area = { width: teamLayout(size).foot.width, maxLines: 2 };
      const { foot } = style;
      const fit = fitText(t.t('vigil.nightHelp'), metricsOf(foot.font), foot.size, area);
      expect(fit).toMatchObject({ fits: true });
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
      for (const key of ['help', 'joins', 'leaves', 'full', 'shikiStays']) {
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
