import { describe, expect, it } from 'vitest';
import { ATTACKS, SPECIES, TEAM_SIZE } from '../../../data/combat/creatures';
import { TYPES } from '../../../data/combat/types';
import { TEXTS } from '../../../data/i18n/texts';
import { NAME_MAX } from '../../../data/player';
import { TITLE_ART } from '../../../data/ui/titleArt';
import { teamPageStyle, type WashiFont } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { measureText } from '../text/textLayout';
import { badgeWidth } from './battleLayout';
import type { UiRect } from './dialogueBand';
import { MOST_ATTACKS, teamPageLayout } from './teamPage';

const inside = (box: UiRect, outer: UiRect): boolean =>
  box.x >= outer.x &&
  box.y >= outer.y &&
  box.x + box.width <= outer.x + outer.width &&
  box.y + box.height <= outer.y + outer.height;

const INTERFACES = [UI_REFERENCE, narrowestUi(BASE, UI_REFERENCE), HUGE_UI];

it('has a line for each attack a creature has', () => {
  const most = Object.values(SPECIES).map(({ attacks }) => attacks.length);
  expect(Math.max(...most)).toBe(MOST_ATTACKS);
});

describe.each(INTERFACES)("the team's page on $width×$height", (ui) => {
  const at = teamPageLayout(ui);
  const style = teamPageStyle(ui);
  const width = (text: string, { font, size }: { font: WashiFont; size: number }): number =>
    measureText(text, metricsOf(font), size);

  it('holds in the book, each page on its side of the fold', () => {
    expect(inside(at.panel, { x: 0, y: 0, ...ui })).toBe(true);
    const right = [at.title, at.line, ...at.rows.map(({ rect }) => rect)];
    const { left } = at;
    const shown = left ? [left.title, left.picture, left.name, left.how, left.can] : [];
    for (const box of [...right, ...shown, ...at.attacks]) {
      expect(inside(box, at.panel)).toBe(true);
      expect([box.x, box.y, box.width, box.height].every(Number.isInteger)).toBe(true);
    }
    expect(at.rows).toHaveLength(TEAM_SIZE);
    for (const { rect, icon, name, under } of at.rows) {
      const box = { x: icon.x, y: icon.y, width: icon.size, height: icon.size };
      for (const part of [name, under]) expect(inside(part, rect)).toBe(true);
      expect(box.x + box.width).toBeLessThanOrEqual(name.x);
      expect(under.height).toBeGreaterThanOrEqual(style.badge.height);
    }
    if (left === null) {
      const last = at.rows.at(-1)?.rect;
      expect((last?.y ?? 0) + (last?.height ?? 0)).toBeLessThan(at.attacks[0]?.y ?? 0);
      return;
    }
    const fold = at.panel.x + at.panel.width / 2;
    for (const box of [...shown, ...at.attacks]) expect(box.x + box.width).toBeLessThan(fold);
    for (const box of right) expect(box.x).toBeGreaterThan(fold);
  });

  it('cuts its picture inside the title', () => {
    if (at.left === null) return;
    const { cut } = style.picture;
    const { width: w, height: h } = at.left.picture;
    const box = { x: cut.x - w / 2, y: cut.y - h / 2, width: w, height: h };
    expect(inside(box, { x: 0, y: 0, width: TITLE_ART.width, height: TITLE_ART.height })).toBe(
      true,
    );
    // Everyone in it, side by side.
    expect((TEAM_SIZE + 1) * style.picture.pitch).toBeLessThanOrEqual(w + 8);
  });

  for (const locale of LOCALES) {
    const t = new Translator(TEXTS, locale);
    const badge = (type: string): number =>
      badgeWidth(
        style.badge,
        width(t.t(TYPES[type as keyof typeof TYPES].name), {
          font: 'strong',
          size: style.badge.nameSize,
        }),
      );

    it(`${locale}: every creature, how it came, every attack`, () => {
      const row = at.rows[0];
      const box = at.attacks[0];
      if (row === undefined || box === undefined) throw new Error('no row');
      const hows = ['shiki', 'tame', 'bind', 'dark'].map((how) => t.t(`team.how.${how}`));
      for (const { name, type } of Object.values(SPECIES)) {
        expect(width(name, style.row.name), name).toBeLessThanOrEqual(row.name.width);
        for (const how of hows) {
          const all = badge(type) + style.badge.padX + width(how, style.row.how);
          expect(all, `${name}, ${how}`).toBeLessThanOrEqual(row.under.width);
        }
        if (at.left === null) continue;
        const all = width(name, style.name) + badge(type);
        expect(all, name).toBeLessThan(at.left.name.width);
      }
      for (const { name, type } of Object.values(ATTACKS)) {
        const label = width(t.t(name), style.attack.label);
        const room = box.width - 2 * style.attack.padX - badge(type);
        expect(label, t.t(name)).toBeLessThanOrEqual(room);
      }
    });

    it(`${locale}: whose team it is, and that nobody came yet`, () => {
      expect(width(t.t('team.team'), style.title)).toBeLessThanOrEqual(at.title.width - 24);
      expect(width(t.t('menu.noTeam'), style.row.how)).toBeLessThanOrEqual(at.title.width - 20);
      if (at.left === null) return;
      const words = t.t('title.saved', { name: 'n'.repeat(NAME_MAX), year: 7 });
      expect(width(words, style.title)).toBeLessThanOrEqual(at.left.title.width);
    });
  }
});
