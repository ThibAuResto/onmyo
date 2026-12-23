import { describe, expect, it } from 'vitest';
import { SPECIES, TEAM_SIZE } from '../../../data/combat/creatures';
import { FONTS, TEAM_PANEL } from '../../../data/ui/washi';
import { TEXTS } from '../../../data/i18n/texts';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { measureText } from '../text/textLayout';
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
});
