import { describe, expect, it } from 'vitest';
import { HOUSES } from '../../../data/houses';
import { NAME_MAX } from '../../../data/player';
import { wantedTexts } from './wantedTexts';
import { TEXTS } from '../../../data/i18n/texts';
import { isCompact, PANEL, sideMenuStyle } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { measureText } from '../text/textLayout';
import type { UiRect } from './dialogueBand';
import { sideEntries, sideMenuLayout, sideWords } from './sideMenu';

const inside = (box: UiRect, outer: UiRect): boolean =>
  box.x >= outer.x &&
  box.y >= outer.y &&
  box.x + box.width <= outer.x + outer.width &&
  box.y + box.height <= outer.y + outer.height;

const SMALL = narrowestUi(BASE, UI_REFERENCE);
const INTERFACES = [UI_REFERENCE, SMALL, HUGE_UI];
const FEWEST = sideEntries(true, false);
const MOST = sideEntries(false, true);

/** Every objective of the game and its reasons, by text key; `{{…}}` are numbers, at most two digits. */
const objectives = (locale: (typeof LOCALES)[number]): string[] =>
  Object.values(TEXTS[locale].objective ?? {})
    .map((text) => String(text).replace(/\{\{\w+\}\}/g, '99'))
    .concat(wantedTexts(new Translator(TEXTS, locale)));

describe('what the menu leads to', () => {
  it('starts on the way back to the game, and ends with the title', () => {
    expect(FEWEST).toEqual(['resume', 'team', 'story', 'keys', 'settings', 'home']);
  });

  it('carries away a game that is not kept (#172), and takes back one another tab took (#162)', () => {
    expect(sideEntries(false, false)).toEqual(['resume', 'export', ...FEWEST.slice(1)]);
    expect(MOST).toEqual(['resume', 'take', 'export', ...FEWEST.slice(1)]);
  });
});

describe.each(INTERFACES)('the menu on $width×$height', (ui) => {
  const style = sideMenuStyle(ui);

  it.each([FEWEST, MOST])('holds on the right of the screen, on whole pixels', (...entries) => {
    const at = sideMenuLayout(ui, entries.length);
    expect(at.panel.x + at.panel.width).toBe(ui.width);
    expect(at.panel.x).toBeGreaterThanOrEqual(ui.width * 0.4);
    const parts = [at.name, at.line, at.words, ...at.rows.map(({ rect }) => rect)];
    for (const box of [
      ...parts,
      ...(at.bust ? [at.bust] : []),
      ...(at.detail ? [at.detail] : []),
    ]) {
      expect(inside(box, at.page)).toBe(true);
      expect([box.x, box.y, box.width, box.height].every(Number.isInteger)).toBe(true);
    }
    const tops = parts.map(({ y }) => y);
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
    expect(at.name.x + at.name.width).toBeLessThanOrEqual(ui.width - PANEL.seal.size);
  });

  for (const locale of LOCALES) {
    const t = new Translator(TEXTS, locale);
    const { rows, detail, name } = sideMenuLayout(ui, MOST.length);

    it(`${locale}: each entry on its row, the year and the brotherhood on one line`, () => {
      const { font, size } = style.row.label;
      for (const entry of MOST) {
        const width = measureText(t.t(`menu.${entry}`), metricsOf(font), size);
        expect(width, entry).toBeLessThanOrEqual(rows[0]?.label.width ?? 0);
      }
      if (detail === null) return;
      for (const house of Object.values(HOUSES)) {
        const words = `${t.t('notebooks.year', { year: 7 })}, ${house.name}`;
        const width = measureText(words, metricsOf(style.head.detail.font), style.head.detail.size);
        expect(width, words).toBeLessThanOrEqual(detail.width);
      }
    });

    it(`${locale}: the longest name still holds, at its least size`, () => {
      const longest = 'M'.repeat(NAME_MAX);
      const words = isCompact(ui) ? t.t('title.saved', { name: longest, year: 7 }) : longest;
      const { font, least } = style.head.name;
      expect(measureText(words, metricsOf(font), least)).toBeLessThanOrEqual(name.width);
    });

    it(`${locale}: every objective, whole`, () => {
      const { words } = sideMenuLayout(ui, FEWEST.length);
      const all = objectives(locale);
      expect(all.length).toBeGreaterThan(100);
      for (const text of all) {
        const { first } = sideWords(words, style, null, text, null);
        expect(first.length * style.objective.height, text).toBeLessThanOrEqual(words.height);
      }
    });

    it(`${locale}: what is wrong with the save, with every entry there`, () => {
      const { words } = sideMenuLayout(ui, MOST.length);
      const said = ['failing', 'volatile', 'lockedDamaged', 'lockedNewer', 'lockedTaken']
        .concat(['leaveConfirm', 'takeConfirm', 'exported', 'failed'])
        .map((key) => t.t(`save.${key}`));
      for (const text of said) {
        const { first } = sideWords(words, style, text, null, null);
        expect(first.length * style.objective.height, text).toBeLessThanOrEqual(words.height);
      }
    });
  }
});

describe('what the menu tells', () => {
  const room = sideMenuLayout(UI_REFERENCE, FEWEST.length).words;
  const tell = (...[said, objective, why]: readonly (string | null)[]) =>
    sideWords(room, sideMenuStyle(UI_REFERENCE), said ?? null, objective ?? null, why ?? null);

  it('says what to do, then why', () => {
    expect(tell(null, 'Go.', 'They wait.')).toEqual({ first: ['Go.'], then: ['They wait.'] });
  });

  it('says first what is wrong, then what to do', () => {
    expect(tell('Not saved.', 'Go.', 'They wait.')).toEqual({
      first: ['Not saved.'],
      then: ['Go.'],
    });
  });

  it('drops the reasons that do not hold', () => {
    const low = { ...room, height: sideMenuStyle(UI_REFERENCE).objective.height };
    expect(sideWords(low, sideMenuStyle(UI_REFERENCE), null, 'Go.', 'They wait.').then).toEqual([]);
  });

  it('says nothing when nothing is asked', () => {
    expect(tell(null, null, null)).toEqual({ first: [], then: [] });
  });
});
