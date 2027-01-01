import { describe, expect, it } from 'vitest';
import { HOUSE_IDS, HOUSES } from '../../../data/houses';
import { TEXTS } from '../../../data/i18n/texts';
import { NAME_MAX } from '../../../data/player';
import { COVERS, NOTEBOOK } from '../../../data/ui/notebookArt';
import { notebooksStyle, SAVE_PANEL } from '../../../data/ui/washi';
import { Progress } from '../../progress/installProgress';
import { snapshotGame } from '../../save/gameSave';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { SLOTS } from '../save/Saves';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { measureText } from '../text/textLayout';
import type { UiRect } from './dialogueBand';
import { barButtons, coverOf, notebookActions, notebooksLayout } from './notebooks';

const PLACE = { zone: 'outdoor', spawn: 'player' } as const;
const game = (house: (typeof HOUSE_IDS)[number] | null) => ({
  slot: 1 as const,
  save: snapshotGame(new Progress(0, [], house), PLACE, new Date(0)),
  fault: null,
});
const EMPTY = { slot: 1, save: null, fault: null } as const;
const LOST = { slot: 1, save: null, fault: 'damaged' } as const;

const inside = (box: UiRect, outer: UiRect): boolean =>
  box.x >= outer.x &&
  box.y >= outer.y &&
  box.x + box.width <= outer.x + outer.width + 0.5 &&
  box.y + box.height <= outer.y + outer.height + 0.5;

describe('a notebook per slot (#582)', () => {
  it('is bound in the cloth of its brotherhood', () => {
    for (const house of HOUSE_IDS) {
      expect(coverOf(game(house))).toBe(house);
      expect(COVERS).toContain(house);
    }
    expect(coverOf(game(null))).toBe('plain');
    expect(coverOf(EMPTY)).toBe('blank');
    expect(coverOf(LOST)).toBe('damaged');
    expect(coverOf(undefined)).toBe('blank');
  });

  it('offers what can be done with it, and always the way back', () => {
    expect(notebookActions(game('ardemont'), false)).toEqual([
      'play',
      'export',
      'erase',
      'import',
      'back',
    ]);
    expect(notebookActions(EMPTY, false)).toEqual(['begin', 'import', 'back']);
    // One that cannot be read is exported as it is, never played (#179).
    expect(notebookActions(LOST, false)).toEqual(['export', 'erase', 'import', 'back']);
    expect(notebookActions(EMPTY, true)[0]).toBe('undo');
    expect(notebookActions(undefined, false)).toEqual(['back']);
  });
});

describe.each([UI_REFERENCE, narrowestUi(BASE, UI_REFERENCE), HUGE_UI])(
  'the notebooks on $width×$height',
  (ui) => {
    const screen = { x: 0, y: 0, ...ui };
    const style = notebooksStyle(ui);

    it('lay side by side, clear of the title, the message and the bar', () => {
      SLOTS.forEach((_, chosen) => {
        const at = notebooksLayout(ui, chosen);
        for (const box of [at.title, at.message, at.bar]) expect(inside(box, screen)).toBe(true);
        expect(at.message.y + at.message.height).toBeLessThanOrEqual(at.bar.y);
        at.books.forEach(({ art, cover, card, lines }, i) => {
          expect(inside(art, screen)).toBe(true);
          expect(inside(card, cover)).toBe(true);
          for (const line of lines) expect(inside(line, cover)).toBe(true);
          expect(cover.y).toBeGreaterThanOrEqual(at.title.y + at.title.height - 4);
          expect(cover.y + cover.height).toBeLessThanOrEqual(at.message.y);
          const next = at.books[i + 1];
          if (next !== undefined) expect(art.x + art.width).toBeLessThanOrEqual(next.art.x + 1);
        });
      });
    });

    it('lift the chosen one', () => {
      const [first, second] = notebooksLayout(ui, 1).books;
      expect(second?.art.y).toBeLessThan(first?.art.y ?? 0);
    });

    for (const locale of LOCALES) {
      const t = new Translator(TEXTS, locale);
      const wide = (text: string, font: 'title' | 'text' | 'strong', size: number): number =>
        measureText(text, metricsOf(font), size);

      it(`${locale}: what is on the slips of paper holds`, () => {
        const [first] = notebooksLayout(ui, 0).books;
        const [name, line, house] = first?.lines ?? [];
        expect(name).toBeDefined();
        // The name shrinks to fit: never under what can be read.
        for (const text of ['M'.repeat(NAME_MAX - 3), t.t('notebooks.new'), t.t('save.newer')]) {
          const { font, least } = style.name;
          expect(wide(text, font, least), text).toBeLessThanOrEqual(name?.width ?? 0);
        }
        if (line !== undefined) {
          for (const text of [t.t('notebooks.year', { year: 7 }), t.t('notebooks.begin')]) {
            expect(wide(text, style.line.font, style.line.size)).toBeLessThanOrEqual(line.width);
          }
        }
        if (house !== undefined) {
          for (const id of HOUSE_IDS) {
            const width = wide(HOUSES[id].name, style.house.font, style.house.size);
            expect(width).toBeLessThanOrEqual(house.width);
          }
        }
      });

      it(`${locale}: the bar holds whatever it offers`, () => {
        const { bar } = notebooksLayout(ui, 0);
        const { font, size } = style.bar.label;
        for (const [view, undoable] of [
          [game('ardemont'), false],
          [EMPTY, false],
          [LOST, false],
          [EMPTY, true],
        ] as const) {
          const labels = notebookActions(view, undoable).map((action) => {
            const undo = { seconds: SAVE_PANEL.undoMs / 1000 };
            const text = action === 'undo' ? t.t('save.undo', undo) : t.t(`notebooks.${action}`);
            return wide(text, font, size);
          });
          const boxes = barButtons(ui, labels);
          boxes.forEach((box, i) => {
            expect(inside(box, bar)).toBe(true);
            expect(box.width - (labels[i] ?? 0)).toBeGreaterThanOrEqual(8);
          });
        }
      });

      it(`${locale}: every message holds on its line`, () => {
        const { font, size, padX } = style.message;
        const keys = ['full', 'exportedRaw', 'importConfirm', 'erased', 'restored'].map(
          (key) => `notebooks.${key}`,
        );
        const kept = ['exported', 'invalid', 'invalidNewer', 'failed', 'eraseFailed', 'undoFailed'];
        for (const key of [...keys, ...kept.map((k) => `save.${k}`)]) {
          expect(wide(t.t(key), font, size), key).toBeLessThanOrEqual(ui.width - 2 * padX);
        }
      });
    }
  },
);

describe('the portrait on a notebook', () => {
  it('shows as much of the player as its frame is large', () => {
    const { inside: card, bust } = NOTEBOOK;
    expect(bust.width * bust.zoom).toBe(card.width);
    expect(bust.height * bust.zoom).toBe(card.height);
  });
});
