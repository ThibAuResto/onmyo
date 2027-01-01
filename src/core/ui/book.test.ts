import { describe, expect, it } from 'vitest';
import { NAME_MAX } from '../../../data/player';
import { FIGHT_HELP, ISLAND_HELP } from '../../../data/keysHelp';
import keyboardMapping from '../../../data/input/keyboard.json';
import { RECAP } from '../../../data/recap';
import { wantedTexts } from './wantedTexts';
import { TEXTS } from '../../../data/i18n/texts';
import {
  bookStyle,
  isCompact,
  keysPageStyle,
  PANEL,
  storyPageStyle,
  type WashiFont,
} from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { controlNameKey } from '../input/controls';
import { parseMapping } from '../input/mapping';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { measureText } from '../text/textLayout';
import { bookLayout, PAGE_IDS, turned } from './book';
import type { UiRect } from './dialogueBand';
import { everySize } from './everySize';
import { fightLines, keysOf, keysPageLayout } from './keysPage';
import { sideWords } from './sideMenu';
import { SCHOOL_YEARS, stacked, storyPageLayout } from './storyPage';

const inside = (box: UiRect, outer: UiRect): boolean =>
  box.x >= outer.x &&
  box.y >= outer.y &&
  box.x + box.width <= outer.x + outer.width &&
  box.y + box.height <= outer.y + outer.height;

/** Where no page is longer than its place. */
const WHOLE = [UI_REFERENCE, narrowestUi(BASE, UI_REFERENCE), HUGE_UI].map(({ width }) => width);
const MAPPING = parseMapping(keyboardMapping);

it('turns its pages round and round', () => {
  expect(PAGE_IDS.map((id) => turned(id, 1))).toEqual(['story', 'keys', 'team']);
  expect(PAGE_IDS.map((id) => turned(id, -1))).toEqual(['keys', 'team', 'story']);
});

describe.each(everySize())('the open notebook on $width×$height', (ui) => {
  const screen = { x: 0, y: 0, ...ui };
  const at = bookLayout(ui);
  const style = bookStyle(ui);
  const width = (text: string, { font, size }: { font: WashiFont; size: number }): number =>
    measureText(text, metricsOf(font), size);

  it('holds on the screen with its tabs, each page on its side of the fold', () => {
    for (const box of [at.panel, ...at.tabs]) expect(inside(box, screen)).toBe(true);
    const fold = at.panel.x + at.panel.width / 2;
    for (const page of [at.left, at.right]) {
      if (page === null) continue;
      for (const box of [page.title, page.line, page.body]) {
        expect(inside(box, at.panel)).toBe(true);
        expect([box.x, box.y, box.width, box.height].every(Number.isInteger)).toBe(true);
      }
    }
    if (at.left !== null) {
      expect(at.left.body.x + at.left.body.width).toBeLessThan(fold);
      expect(at.right.body.x).toBeGreaterThan(fold);
    }
    // Clear of the cross that closes it.
    for (const tab of at.tabs) {
      const beside = tab.x + tab.width <= at.panel.x + at.panel.width - PANEL.seal.size;
      expect(beside || tab.y >= at.panel.y + PANEL.seal.size).toBe(true);
    }
  });

  for (const locale of LOCALES) {
    const t = new Translator(TEXTS, locale);

    it(`${locale}: each tab and each title on one line`, () => {
      PAGE_IDS.forEach((id, i) => {
        const room = (at.tabs[i]?.width ?? 0) - 6;
        expect(width(t.t(`menu.${id}`), style.tab.label), id).toBeLessThanOrEqual(room);
      });
      if (at.left === null) return;
      const left = ['menu.now', 'menu.onIsland'].map((key) => t.t(key));
      left.push(t.t('title.saved', { name: 'n'.repeat(NAME_MAX), year: SCHOOL_YEARS }));
      for (const words of left) {
        expect(width(words, style.title), words).toBeLessThanOrEqual(at.left.title.width);
      }
      // The cross takes the end of the right one's.
      for (const words of ['team.team', 'menu.inFight'].map((key) => t.t(key))) {
        const room = at.right.title.width - PANEL.seal.size;
        expect(width(words, style.title), words).toBeLessThanOrEqual(room);
      }
    });

    describe(`${locale}: the story`, () => {
      const page = storyPageLayout(ui);
      const S = storyPageStyle(ui);

      it('tells every year whole, to its last sentence', () => {
        for (const [year, parts] of Object.entries(RECAP)) {
          const texts = parts.map(({ text }) => t.t(text));
          const { height } = stacked(texts, page.told.width, S.told);
          // Elsewhere, it scrolls.
          if (WHOLE.includes(ui.width)) {
            expect(height, year).toBeLessThanOrEqual(page.told.height);
          }
          const title = t.t(`recap.${year}.title`);
          if (isCompact(ui)) {
            const words = t.t('menu.yearTitle', { year, title });
            expect(width(words, { ...S.detail, size: 10 })).toBeLessThan(page.detail.width - 24);
            continue;
          }
          const room = at.right.title.width - PANEL.seal.size;
          expect(width(title, { ...style.title, size: 12 }), title).toBeLessThanOrEqual(room);
        }
      });

      it('says every objective, and the name of every year', () => {
        if (page.left === null) return;
        const { now, years, head } = page.left;
        for (const box of [now, head, ...years]) {
          expect(inside(box, at.left?.body ?? screen)).toBe(true);
        }
        const all = Object.values(TEXTS[locale].objective ?? {}).map(String);
        for (const text of [...all, ...wantedTexts(t)]) {
          const { first } = sideWords(now, S, null, text.replace(/\{\{\w+\}\}/g, '99'), null);
          expect(first.length * S.objective.height, text).toBeLessThanOrEqual(now.height);
        }
        for (const year of Object.keys(RECAP)) {
          const room = (years[0]?.width ?? 0) - S.years.padX - S.years.numberWidth;
          expect(width(t.t(`recap.${year}.title`), S.years.label)).toBeLessThanOrEqual(room);
        }
        expect(years).toHaveLength(SCHOOL_YEARS);
      });
    });

    it.each([false, true])(`${locale}: the keys and the fight (on a touch screen: %s)`, (touch) => {
      const page = keysPageLayout(ui);
      const K = keysPageStyle(ui);
      const name = (action: (typeof ISLAND_HELP)[number]['actions'][number]): string =>
        t.t(controlNameKey(MAPPING, action, touch));
      ISLAND_HELP.forEach((help, i) => {
        const { text } = help;
        const row = page.island[i];
        if (row === undefined) throw new Error(text);
        const cap = width(keysOf(help, touch).map(name).join(' / '), K.cap) + 2 * K.cap.padX;
        expect(cap, text).toBeLessThanOrEqual(row.caps.width - 2);
        expect(width(t.t(text), K.row.label), t.t(text)).toBeLessThanOrEqual(row.label.width);
      });
      expect(inside(page.note, (at.left ?? at.right).body)).toBe(true);
      expect(width(t.t('menu.mouse'), K.note)).toBeLessThanOrEqual(page.note.width);
      const key = name('confirm');
      const { height } = fightLines(
        ui,
        FIGHT_HELP.map(({ text }) => t.t(text, { key })),
      );
      expect(height).toBeLessThanOrEqual(page.fight.height);
      for (const help of FIGHT_HELP) {
        const room = K.fight.beside === 0 ? page.fight.width : K.fight.beside - 4;
        expect(width(t.t(help.name), K.fight.name), help.name).toBeLessThanOrEqual(room);
      }
    });
  }
});

describe('texts one under the other', () => {
  const style = { font: 'text', size: 10, height: 12 } as const;

  it('leaves the gap between two of them', () => {
    const { blocks, height } = stacked(['One.', 'Two.'], 200, { ...style, gap: 5 });
    expect(blocks).toEqual([
      { y: 0, lines: ['One.'] },
      { y: 17, lines: ['Two.'] },
    ]);
    expect(height).toBe(29);
  });

  it('makes one paragraph without a gap', () => {
    const { blocks } = stacked(['One.', 'Two.'], 200, { ...style, gap: 0 });
    expect(blocks).toEqual([{ y: 0, lines: ['One. Two.'] }]);
  });
});
