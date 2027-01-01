import { describe, expect, it } from 'vitest';
import { ATTACKS, SPECIES, TEAM_SIZE } from '../../../data/combat/creatures';
import { TYPES } from '../../../data/combat/types';
import { TEXTS } from '../../../data/i18n/texts';
import { TITLE_ART } from '../../../data/ui/titleArt';
import { teamPageStyle, type WashiFont } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { measureText } from '../text/textLayout';
import { badgeWidth } from './battleLayout';
import { bookLayout } from './book';
import type { UiRect } from './dialogueBand';
import { everySize } from './everySize';
import { HALF_BODY, MOST_ATTACKS, pitchIn, teamPageLayout } from './teamPage';

const inside = (box: UiRect, outer: UiRect): boolean =>
  box.x >= outer.x &&
  box.y >= outer.y &&
  box.x + box.width <= outer.x + outer.width &&
  box.y + box.height <= outer.y + outer.height;

/** Where the whole team shows at once. */
const WHOLE = [UI_REFERENCE, narrowestUi(BASE, UI_REFERENCE), HUGE_UI].map(({ width }) => width);

it('has a line for each attack a creature has', () => {
  const most = Object.values(SPECIES).map(({ attacks }) => attacks.length);
  expect(Math.max(...most)).toBe(MOST_ATTACKS);
});

describe.each(everySize())("the team's page on $width×$height", (ui) => {
  const at = teamPageLayout(ui);
  const { left: first, right: second } = bookLayout(ui);
  const style = teamPageStyle(ui);
  const width = (text: string, { font, size }: { font: WashiFont; size: number }): number =>
    measureText(text, metricsOf(font), size);

  it('holds on the pages, everything on whole pixels', () => {
    // Elsewhere, it scrolls.
    const list = WHOLE.includes(ui.width) ? second.body : { ...at.list, height: at.long };
    for (const { rect } of at.rows) expect(inside(rect, list)).toBe(true);
    const { left } = at;
    const shown = left ? [left.picture, left.name, left.how, left.can] : [];
    for (const box of [...shown, ...at.attacks]) {
      expect(inside(box, (first ?? second).body)).toBe(true);
      expect([box.x, box.y, box.width, box.height].every(Number.isInteger)).toBe(true);
    }
    expect(at.rows).toHaveLength(TEAM_SIZE);
    for (const { rect, icon, name, under, how } of at.rows) {
      for (const part of [name, under, how ?? under]) expect(inside(part, rect)).toBe(true);
      expect(icon.x + icon.size).toBeLessThanOrEqual(name.x);
      expect(under.height).toBeGreaterThanOrEqual(style.badge.height);
    }
    if (left !== null) return;
    const last = at.rows.at(-1)?.rect;
    expect((last?.y ?? 0) + (last?.height ?? 0)).toBeLessThan(at.attacks[0]?.y ?? 0);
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
    const pitch = pitchIn(w, TEAM_SIZE + 1, style.picture.pitch);
    expect(TEAM_SIZE * pitch + 2 * HALF_BODY).toBeLessThanOrEqual(w);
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
          const came = width(how, style.row.how);
          const all = row.how ? Math.max(badge(type), came) : badge(type) + style.badge.padX + came;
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

    it(`${locale}: that nobody came yet`, () => {
      expect(width(t.t('menu.noTeam'), style.row.how)).toBeLessThanOrEqual(second.body.width - 20);
    });
  }
});
