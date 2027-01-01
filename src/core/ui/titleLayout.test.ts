import { describe, expect, it } from 'vitest';
import { TEAM_SIZE } from '../../../data/combat/creatures';
import { TEXTS } from '../../../data/i18n/texts';
import { PLACE_NAMES } from '../../../data/places';
import { LOOKS, OUTFITS } from '../../../data/player';
import { avatarStyle, isCompact, TITLE, titleStyle } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { fitText, measureText } from '../text/textLayout';
import { NAME_ACTIONS } from './avatar';
import type { UiRect } from './dialogueBand';
import {
  artZoom,
  AVATAR_ROWS,
  avatarLayout,
  clearOf,
  nameSize,
  standings,
  titleEntries,
} from './titleLayout';

const inside = (box: UiRect, outer: UiRect): boolean =>
  box.x >= outer.x &&
  box.y >= outer.y &&
  box.x + box.width <= outer.x + outer.width &&
  box.y + box.height <= outer.y + outer.height;

const INTERFACES = [UI_REFERENCE, narrowestUi(BASE, UI_REFERENCE), HUGE_UI];

describe.each(INTERFACES)('the title screen and the character panel on $width×$height', (ui) => {
  const screen = { x: 0, y: 0, ...ui };
  const at = avatarLayout(ui);

  it('holds in the smallest interface, everything on whole pixels', () => {
    for (const box of [at.panel, ...titleEntries(ui, 4), ...titleEntries(ui, 3, true)]) {
      expect(inside(box, screen)).toBe(true);
    }
    const parts = [at.figure, ...at.rows, at.written, ...at.letters.flat()];
    for (const box of parts) {
      expect(inside(box, at.panel)).toBe(true);
      expect(box.y + box.height).toBeLessThanOrEqual(at.footLine.y);
      expect([box.x, box.y, box.width, box.height].every(Number.isInteger)).toBe(true);
    }
  });

  it('stands the whole team right of the entries, on the picture', () => {
    const { x, width } = titleStyle(ui).entry;
    for (const count of [1, TEAM_SIZE + 1]) {
      const all = standings(ui, count);
      expect(all).toHaveLength(count);
      for (const spot of all) {
        expect(spot.x).toBeGreaterThan(x + width);
        expect(spot.x).toBeLessThan(ui.width - 16);
        expect(spot.y).toBeLessThan(ui.height);
      }
    }
  });

  for (const locale of LOCALES) {
    it(`the game's name keeps its margins, ${locale}`, () => {
      const { font, size, margin } = titleStyle(ui).name;
      const name = new Translator(TEXTS, locale).t('title.name');
      const at = (px: number) => measureText(name, metricsOf(font), px);
      const small = nameSize(ui, at(size));
      expect(at(small)).toBeLessThanOrEqual(ui.width - 2 * margin);
      expect(small).toBeGreaterThanOrEqual(16);
      expect(nameSize(ui, at(size))).toBe(size);
    });

    it(`the entries and the game they take up hold beside the school, ${locale}`, () => {
      const texts = new Translator(TEXTS, locale);
      const { entry, saved } = titleStyle(ui);
      for (const key of ['continue', 'begin', 'books', 'settings']) {
        const wide = measureText(texts.t(`title.${key}`), metricsOf(entry.font), entry.size);
        expect(wide, key).toBeLessThanOrEqual(entry.width - entry.padX);
      }
      const last = titleEntries(ui, 4).at(-1);
      const top = ui.height - saved.bottom - saved.where.height - saved.who.height;
      expect((last?.y ?? 0) + entry.height).toBeLessThanOrEqual(top);
      // Up to the first of the team.
      const [first] = standings(ui, TEAM_SIZE + 1);
      const room = (first?.x ?? 0) - TITLE.team.half * artZoom(ui) - entry.x;
      const who = texts.t('title.saved', { name: 'Tsukikage', year: 7 });
      for (const line of [who, texts.t('title.unread')]) {
        const wide = measureText(line, metricsOf(saved.who.font), saved.who.size);
        expect(wide, line).toBeLessThanOrEqual(room);
      }
      // The place alone, where the brotherhood would not hold beside it.
      for (const key of Object.values(PLACE_NAMES)) {
        const place = texts.t(key);
        const wide = measureText(place, metricsOf(saved.where.font), saved.where.size);
        expect(wide, place).toBeLessThanOrEqual(room);
      }
    });

    it(`every text fits, ${locale}`, () => {
      const texts = new Translator(TEXTS, locale);
      const width = (key: string, { font, size }: { font: 'text' | 'strong'; size: number }) =>
        measureText(texts.t(key), metricsOf(font), size);
      const { row, foot, letter } = avatarStyle(ui);
      const label = Math.max(
        ...AVATAR_ROWS.slice(0, -1).map((key) => width(`avatar.${key}`, row.label)),
      );
      expect(label).toBeLessThan(row.valueX - row.padX);
      const room = (at.rows[0]?.width ?? 0) - row.valueX - 2 * row.arrow;
      for (const key of [
        ...LOOKS.map((l) => `looks.${l}`),
        ...OUTFITS.map((o) => `outfits.${o}`),
      ]) {
        expect(width(`avatar.${key}`, row.label), key).toBeLessThan(room);
      }
      for (const key of ['help', 'helpName'].flatMap((help) =>
        ['keys', 'mouse', 'touch'].map((by) => `${help}.${by}`),
      )) {
        const area = { width: at.foot.width, maxLines: isCompact(ui) ? 2 : 1 };
        const fit = fitText(texts.t(`avatar.${key}`), metricsOf(foot.font), foot.size, area);
        expect(fit, key).toMatchObject({ fits: true });
      }
      for (const key of NAME_ACTIONS) {
        expect(width(`avatar.${key}`, letter)).toBeLessThan(at.letters.at(-1)?.[0]?.width ?? 0);
      }
    });
  }
});

describe('the line of the saved game, and the touch controls over it (#615)', () => {
  const line = { y: 300, height: 29 };

  it('starts where it did while nothing covers it', () => {
    expect(clearOf(30, line, null)).toBe(30);
    expect(clearOf(30, line, { x: 0, y: 200, width: 90, height: 100 })).toBe(30);
    // A phone: the ways stand in the black band at the side.
    expect(clearOf(30, line, { x: -100, y: 250, width: 90, height: 90 })).toBe(30);
  });

  it('starts past them otherwise', () => {
    const pad = { x: 4, y: 250, width: 90.5, height: 90 };
    expect(clearOf(30, line, pad)).toBeGreaterThan(pad.x + pad.width);
  });
});
