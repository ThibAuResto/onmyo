import { describe, expect, it } from 'vitest';
import { TEXTS } from '../../../data/i18n/texts';
import { LOOKS, NAME_MAX, OUTFITS } from '../../../data/player';
import { avatarStyle, isCompact, TITLE } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { fitText, measureText } from '../text/textLayout';
import { NAME_ACTIONS } from './avatar';
import type { UiRect } from './dialogueBand';
import { AVATAR_ROWS, avatarLayout, nameSize, titleEntries } from './titleLayout';

const inside = (box: UiRect, outer: UiRect): boolean =>
  box.x >= outer.x &&
  box.y >= outer.y &&
  box.x + box.width <= outer.x + outer.width &&
  box.y + box.height <= outer.y + outer.height;

const INTERFACES = [narrowestUi(BASE, UI_REFERENCE), HUGE_UI];

describe.each(INTERFACES)('the title screen and the character panel on $width×$height', (ui) => {
  const screen = { x: 0, y: 0, ...ui };
  const at = avatarLayout(ui);

  it('holds in the smallest interface, everything on whole pixels', () => {
    for (const box of [at.panel, ...titleEntries(ui, 3), ...titleEntries(ui, 3, true)]) {
      expect(inside(box, screen)).toBe(true);
    }
    const parts = [at.figure, ...at.rows, at.written, ...at.letters.flat()];
    for (const box of parts) {
      expect(inside(box, at.panel)).toBe(true);
      expect(box.y + box.height).toBeLessThanOrEqual(at.footLine.y);
      expect([box.x, box.y, box.width, box.height].every(Number.isInteger)).toBe(true);
    }
  });

  for (const locale of LOCALES) {
    it(`the game's name keeps its margins, ${locale}`, () => {
      const { font, size, margin } = TITLE.name;
      const name = new Translator(TEXTS, locale).t('title.name');
      const at = (px: number) => measureText(name, metricsOf(font), px);
      const small = nameSize(ui, at(size));
      expect(at(small)).toBeLessThanOrEqual(ui.width - 2 * margin);
      expect(small).toBeGreaterThanOrEqual(16);
      expect(nameSize(UI_REFERENCE, at(size))).toBe(size);
    });

    it(`every text fits, ${locale}`, () => {
      const texts = new Translator(TEXTS, locale);
      const width = (key: string, { font, size }: { font: 'text' | 'strong'; size: number }) =>
        measureText(texts.t(key), metricsOf(font), size);
      for (const key of ['continue', 'begin', 'settings']) {
        expect(width(`title.${key}`, TITLE.entry)).toBeLessThan(TITLE.entry.width - 20);
      }
      const measure = (text: string): number =>
        measureText(text, metricsOf(TITLE.entry.font), TITLE.entry.size);
      const longest = texts.t('title.saved', { name: 'M'.repeat(NAME_MAX), year: 7 });
      for (const game of [longest, texts.t('save.newer'), texts.t('save.damaged')]) {
        const label = texts.t('title.slot', { n: 3, game });
        expect(measure(label), label).toBeLessThan(TITLE.entry.wide - 20);
      }
      for (const key of ['overwrite', 'failed']) {
        expect(width(`title.${key}`, TITLE.saved)).toBeLessThan(ui.width - 20);
      }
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
