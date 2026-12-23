import { NAME_MAX } from '../../../data/player';
import { describe, expect, it } from 'vitest';
import { TEXTS } from '../../../data/i18n/texts';
import { SAVE_PANEL, type WashiFont } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, narrowestUi, UI_REFERENCE } from '../scale';
import { SLOTS } from '../save/Saves';
import { metricsOf } from '../text/fontMetrics';
import { fitText } from '../text/textLayout';
import { SAVE_BUTTONS, saveMenuLayout } from './saveMenu';

// GAME_DESIGN.md §9.1, « Rien ne déborde »: every text of the save menu, in
// both languages, on one line of its box, on the narrowest interface.
const layout = saveMenuLayout(narrowestUi(BASE, UI_REFERENCE));
const P = SAVE_PANEL;
/**
 * The bonds of a save have no cap in the data: 999 creatures, three digits,
 * is far past any game the year can hold (4 active, GAME_DESIGN.md §5.4).
 */
const CREATURE_COUNTS = [0, 1, 999];

function expectOneLine(
  text: string,
  font: WashiFont,
  size: number,
  width: number | undefined,
): void {
  const fit = fitText(text, metricsOf(font), size, { width: width ?? 0, maxLines: 1 });
  expect(fit, text).toMatchObject({ fits: true });
}

describe('the save menu holds every text', () => {
  const { title, slots, buttons, message, marked } = layout;

  for (const locale of LOCALES) {
    const t = new Translator(TEXTS, locale);

    it(`${locale}: the title, for each slot`, () => {
      for (const n of SLOTS) {
        expectOneLine(
          t.t('save.title', { n }),
          P.header.title.font,
          P.header.title.size,
          title.width,
        );
      }
    });

    it(`${locale}: each slot's name and every detail`, () => {
      const { name, detail } = P.slot;
      for (const n of SLOTS) {
        expectOneLine(t.t('save.slot', { n }), name.font, name.size, slots[n - 1]?.name.width);
      }
      const details = [
        t.t('save.empty'),
        t.t('save.damaged'),
        t.t('save.newer'),
        ...CREATURE_COUNTS.map((count) =>
          t.t('save.detail', {
            name: 'M'.repeat(NAME_MAX),
            creatures: t.t('save.creatures', { count }),
          }),
        ),
      ];
      for (const text of details)
        expectOneLine(text, detail.font, detail.size, slots[0]?.detail.width);
    });

    it(`${locale}: the buttons`, () => {
      const { font, size } = P.buttons.label;
      SAVE_BUTTONS.forEach((key, i) => {
        expectOneLine(t.t(`save.${key}`), font, size, buttons[i]?.label.width);
      });
    });

    it(`${locale}: every message, each question after its diamond`, () => {
      const { font, size } = P.footer.text;
      for (const key of [
        'exported',
        'invalid',
        'invalidNewer',
        'failed',
        'eraseFailed',
        'here',
        'failing',
        'volatile',
        'lockedDamaged',
        'lockedNewer',
      ]) {
        expectOneLine(t.t(`save.${key}`), font, size, message.width);
      }
      for (const key of ['importConfirm', 'eraseConfirm', 'leaveConfirm']) {
        expectOneLine(t.t(`save.${key}`), font, size, marked.width);
      }
    });
  }
});
