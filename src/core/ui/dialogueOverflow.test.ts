import { describe, expect, it } from 'vitest';
import { PORTRAIT_SIZE, PORTRAITS } from '../../../data/characters';
import { DIALOGUES } from '../../../data/dialogues';
import { TEXTS } from '../../../data/i18n/texts';
import { DIALOGUE_BAND, dialogueStyle } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { fitText, measureText, wrapText } from '../text/textLayout';
import { CEREMONY, paperDialogue } from '../../../data/ceremony';
import { NAME_MAX } from '../../../data/player';
import { HOUSE_IDS } from '../../../data/houses';
import { choicePanel, dialogueBand } from './dialogueBand';

/** Every omikuji the ceremony can draw: built from its data, not listed in DIALOGUES. */
const PAPERS = HOUSE_IDS.flatMap((house) => [
  paperDialogue(house, null),
  ...CEREMONY.acts.flatMap((act) =>
    act.answers.map((answer) => paperDialogue(house, answer.verse)),
  ),
]);

// GAME_DESIGN.md §9.1, « Rien ne déborde »: every line and every name, in both
// languages, on the narrowest interface the game can get, as the game looks them up.
describe('portraits', () => {
  it('has a say on every character who speaks: a portrait, or none yet', () => {
    const speakers = new Set(Object.values(DIALOGUES).map((def) => def.speaker));
    for (const speaker of speakers) {
      expect(speaker in PORTRAITS, speaker).toBe(speaker.startsWith('npc.'));
    }
  });
});

describe('the dialogue band holds every text', () => {
  const ui = narrowestUi(BASE, UI_REFERENCE);
  const { text, name } = DIALOGUE_BAND;

  for (const locale of LOCALES) {
    const texts = new Translator(TEXTS, locale);
    // The widest name a player can write.
    texts.setPlayer('M'.repeat(NAME_MAX));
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

      const choices: readonly string[] = 'choices' in def ? def.choices : [];
      if (choices.length === 0) continue;
      it(`${id}, ${locale}: the answers fit their panel, above the band`, () => {
        const { font, size } = DIALOGUE_BAND.choices;
        const nameWidth = measureText(texts.t(def.speaker), metricsOf(name.font), name.size);
        const face = PORTRAITS[def.speaker] ?? null;
        const band = dialogueBand(ui, nameWidth, face === null ? null : PORTRAIT_SIZE);
        const widths = choices.map((key) => measureText(texts.t(key), metricsOf(font), size));
        const { panel } = choicePanel(DIALOGUE_BAND, band, widths);
        expect(panel.x, 'panel wider than the band').toBeGreaterThanOrEqual(band.band.x);
        expect(panel.y, 'panel above the screen').toBeGreaterThanOrEqual(0);
        const frame = band.portrait?.frame;
        if (frame !== undefined) {
          expect(panel.x, 'panel over the portrait').toBeGreaterThan(frame.x + frame.width);
        }
      });
    }

    it(`omikuji, ${locale}: every paper fits, and its name its tab`, () => {
      const box = dialogueBand(ui, 0).text;
      for (const paper of PAPERS) {
        for (const key of paper.lines) {
          const fit = fitText(texts.t(key), metricsOf(text.font), text.size, box);
          expect(fit, key).toMatchObject({ fits: true });
        }
        const width = measureText(texts.t(paper.speaker), metricsOf(name.font), name.size);
        expect(width).toBeLessThanOrEqual(name.maxWidth);
      }
    });
  }
});

describe('the compact dialogue band holds every text (#137)', () => {
  const ui = HUGE_UI;
  const style = dialogueStyle(ui);

  for (const locale of LOCALES) {
    const texts = new Translator(TEXTS, locale);
    texts.setPlayer('M'.repeat(NAME_MAX));

    it(`${locale}: every line fits its width, in 3 pages at most`, () => {
      const { width } = dialogueBand(ui, 0).text;
      const { font, size, maxLines } = style.text;
      const lines = [...Object.values(DIALOGUES), ...PAPERS].flatMap((def) => [...def.lines]);
      for (const key of lines) {
        const rows = wrapText(texts.t(key), metricsOf(font), size, width);
        for (const row of rows) {
          expect(measureText(row, metricsOf(font), size), key).toBeLessThanOrEqual(width);
        }
        expect(Math.ceil(rows.length / maxLines), key).toBeLessThanOrEqual(3);
      }
    });

    it(`${locale}: the names, the portrait and the answers stay on screen`, () => {
      const { font, size } = style.choices;
      for (const def of Object.values(DIALOGUES)) {
        const nameWidth = measureText(
          texts.t(def.speaker),
          metricsOf(style.name.font),
          style.name.size,
        );
        const face = PORTRAITS[def.speaker] ?? null;
        const band = dialogueBand(ui, nameWidth, face === null ? null : PORTRAIT_SIZE);
        expect(band.portrait?.frame.y ?? 0, def.speaker).toBeGreaterThanOrEqual(0);
        if (!('choices' in def)) continue;
        const widths = def.choices.map((key) => measureText(texts.t(key), metricsOf(font), size));
        const { panel } = choicePanel(style, band, widths);
        expect(panel.x, def.choices[0]).toBeGreaterThanOrEqual(0);
        expect(panel.y, def.choices[0]).toBeGreaterThanOrEqual(0);
      }
    });
  }
});
