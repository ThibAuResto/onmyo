import { describe, expect, it } from 'vitest';
import { DIALOGUES } from '../../../data/dialogues';
import { TEXTS } from '../../../data/i18n/texts';
import { DIALOGUE_BAND } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { fitText, measureText } from '../text/textLayout';
import { dialogueBand } from './dialogueBand';

// GAME_DESIGN.md §9.1, « Rien ne déborde »: every line and every name, in both
// languages, on the narrowest interface the game can get, as the game looks them up.
describe('the dialogue band holds every text', () => {
  const ui = narrowestUi(BASE, UI_REFERENCE);
  const { text, name } = DIALOGUE_BAND;

  for (const locale of LOCALES) {
    const texts = new Translator(TEXTS, locale);
    for (const [id, def] of Object.entries(DIALOGUES)) {
      it(`${id}, ${locale}: each line fits in ${text.maxLines} lines`, () => {
        const box = dialogueBand(ui, 0).text;
        for (const key of def.lines) {
          const fit = fitText(texts.t(key), metricsOf(text.font), text.size, box);
          expect(fit, key).toMatchObject({ fits: true });
        }
      });

      it(`${id}, ${locale}: the speaker's name fits its tab`, () => {
        const width = measureText(texts.t(def.speaker), metricsOf(name.font), name.size);
        expect(width).toBeLessThanOrEqual(name.maxWidth);
      });
    }
  }
});
