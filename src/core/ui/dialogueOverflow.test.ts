import { describe, expect, it } from 'vitest';
import { DIALOGUES } from '../../../data/dialogues';
import { TEXTS } from '../../../data/i18n/texts';
import { DIALOGUE_BAND } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { BASE, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { dialogueBand } from './dialogueBand';
import { fitText, measureText } from '../text/textLayout';

/** Looks a dotted text key up, as i18next does. */
function lookUp(texts: unknown, key: string): string {
  const value = key.split('.').reduce<unknown>((node, part) => {
    return node !== null && typeof node === 'object'
      ? (node as Record<string, unknown>)[part]
      : undefined;
  }, texts);
  if (typeof value !== 'string') throw new Error(`No text for ${key}`);
  return value;
}

// GAME_DESIGN.md §9.1, « Rien ne déborde »: every line and every name, in both
// languages, on the narrowest interface the game can get.
describe('the dialogue band holds every text', () => {
  const ui = narrowestUi(BASE, UI_REFERENCE);
  const { text, name } = DIALOGUE_BAND;

  for (const locale of LOCALES) {
    for (const [id, def] of Object.entries(DIALOGUES)) {
      it(`${id}, ${locale}: each line fits in ${text.maxLines} lines`, () => {
        const box = dialogueBand(ui, 0).text;
        for (const key of def.lines) {
          const fit = fitText(lookUp(TEXTS[locale], key), metricsOf(text.font), text.size, box);
          expect(fit, key).toMatchObject({ fits: true });
        }
      });

      it(`${id}, ${locale}: the speaker's name fits its tab`, () => {
        const width = measureText(
          lookUp(TEXTS[locale], def.speaker),
          metricsOf(name.font),
          name.size,
        );
        expect(width).toBeLessThanOrEqual(name.maxWidth);
      });
    }
  }
});
