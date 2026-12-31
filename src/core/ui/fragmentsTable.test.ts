import { describe, expect, it } from 'vitest';
import { DIALOGUES } from '../../../data/dialogues';
import { FRAGMENTS, FRAGMENTS_TABLE as T } from '../../../data/fragments';
import { TEXTS } from '../../../data/i18n/texts';
import { PANEL } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { measureText, wrapText } from '../text/textLayout';
import { fragmentsLayout, wholeStyle } from './fragmentsTable';

describe.each([UI_REFERENCE, narrowestUi(BASE, UI_REFERENCE), HUGE_UI])(
  'the table of the fragments on $width×$height',
  (ui) => {
    const at = fragmentsLayout(ui);

    it('holds everything, nothing over anything', () => {
      for (const box of [...at.slots, at.page, ...at.hand(5), at.name, at.how]) {
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(ui.width);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThanOrEqual(ui.height);
      }
      const rows = [at.slots[0], at.page, at.hand(1)[0], at.name, at.how];
      rows.reduce((above, box) => {
        expect(box?.y).toBeGreaterThanOrEqual((above?.y ?? 0) + (above?.height ?? 0));
        return box;
      });
    });

    it('leaves the corner to the cross (#539)', () => {
      const last = at.slots.at(-1);
      expect((last?.x ?? 0) + (last?.width ?? 0)).toBeLessThan(ui.width - PANEL.seal.size);
    });

    describe.each(LOCALES)('in %s', (locale) => {
      const texts = new Translator(TEXTS, locale);
      const metrics = metricsOf(T.text.font);

      it('has room for every line, and for the whole sentence', () => {
        const { size, lineHeight, gap, padX, padY, maxWidth } = wholeStyle(ui);
        const page = at.page.width - 2 * T.page.padX;
        for (const { fragment } of FRAGMENTS.truth) {
          for (const says of ['ask', 'line']) {
            const lines = wrapText(
              texts.t(`fragments.${fragment}.${says}`),
              metrics,
              T.text.size,
              page,
            );
            expect(lines.length * T.text.lineHeight).toBeLessThanOrEqual(at.page.height);
          }
          const name = texts.t(`fragments.${fragment}.name`);
          expect(measureText(name, metricsOf(T.name.font), T.name.size)).toBeLessThan(ui.width);
        }
        for (const by of ['keys', 'mouse', 'touch']) {
          const how = texts.t(`fragments.how.${by}`);
          expect(measureText(how, metrics, T.text.size)).toBeLessThan(ui.width);
        }
        const width = Math.min(maxWidth, ui.width - 12) - 2 * padX;
        const all = FRAGMENTS.truth.flatMap(({ fragment }) =>
          wrapText(texts.t(`fragments.${fragment}.line`), metrics, size, width),
        );
        const height = all.length * lineHeight + 4 * gap + 2 * padY;
        expect(height + PANEL.shadow.y + 2).toBeLessThanOrEqual(ui.height);
      });
    });
  },
);

it('asks what each proves, with one right answer among three', () => {
  for (const { proves, answer } of FRAGMENTS.truth) {
    const { choices } = DIALOGUES[proves] as { choices?: readonly string[] };
    expect(choices).toHaveLength(3);
    expect(choices?.[answer]).toBeDefined();
  }
});
