import { describe, expect, it } from 'vitest';
import { OBJECTIVE_NOTE, PLACE_SIGN } from '../../../data/ui/washi';
import { NAMED_PARTS, PLACE_NAMES } from '../../../data/places';
import en from '../../../data/i18n/en.json';
import fr from '../../../data/i18n/fr.json';
import { Translator } from '../i18n/Translator';
import { metricsOf } from '../text/fontMetrics';
import { measureText } from '../text/textLayout';
import { objectiveNote, placeSign } from './objectiveNote';
import { PlaceSign } from './PlaceSign';

const { fadeMs, shownMs } = PLACE_SIGN;

describe('PlaceSign', () => {
  it('shows a new place, then fades by itself and stays away', () => {
    const sign = new PlaceSign();
    sign.update(fadeMs / 2, 'garden');
    expect([sign.name, sign.alpha]).toEqual(['garden', 0.5]);
    sign.update(shownMs, 'garden');
    expect(sign.alpha).toBe(1);
    sign.update(fadeMs / 2, 'garden');
    expect(sign.alpha).toBe(0.5);
    for (let i = 0; i < 100; i++) sign.update(fadeMs, 'garden');
    expect(sign.alpha).toBe(0);
    sign.update(fadeMs, 'academy');
    expect([sign.name, sign.alpha]).toEqual(['academy', 1]);
  });

  it('waits out a scene, and says the same place once only', () => {
    const sign = new PlaceSign();
    sign.update(shownMs * 9, null);
    expect(sign.alpha).toBe(0);
    sign.update(fadeMs, 'fields');
    // Cut short by a dialogue: it has the rest of its time after it.
    sign.update(shownMs * 9, null);
    expect(sign.alpha).toBe(0);
    sign.update(fadeMs, 'fields');
    expect(sign.alpha).toBe(1);
    for (let i = 0; i < 100; i++) sign.update(fadeMs, 'fields');
    sign.update(fadeMs, null);
    sign.update(fadeMs, 'fields');
    expect(sign.alpha).toBe(0);
  });

  it('goes under the objective, clear of the player at the largest texts', () => {
    const small = { width: 320, height: 180 };
    const { font, size } = PLACE_SIGN;
    const keys = [...Object.values(PLACE_NAMES), ...NAMED_PARTS.map((part) => part.name)];
    for (const locale of ['fr', 'en'] as const) {
      const texts = new Translator({ fr, en }, locale);
      for (const key of keys) {
        const name = texts.t(key);
        expect(name).not.toBe(key);
        const width = measureText(name, metricsOf(font), size);
        for (let lines = 0; lines <= OBJECTIVE_NOTE.maxLines; lines++) {
          const widths = Array.from({ length: lines }, () => 100);
          const { panel } = placeSign(width, lines);
          const note = objectiveNote(widths).panel;
          if (lines > 0) expect(panel.y).toBeGreaterThan(note.y + note.height);
          else expect(panel.y).toBe(OBJECTIVE_NOTE.margin);
          // The player stands in the middle of the view, a tile wide.
          expect(panel.x + panel.width, name).toBeLessThan(small.width / 2 - 16);
        }
      }
    }
  });
});
