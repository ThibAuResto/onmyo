import { describe, expect, it } from 'vitest';
import { OBJECTIVE_NOTE, SIGN } from '../../../data/ui/washi';
import { NAMED_PARTS, PLACE_NAMES } from '../../../data/places';
import en from '../../../data/i18n/en.json';
import fr from '../../../data/i18n/fr.json';
import { Translator } from '../i18n/Translator';
import { metricsOf } from '../text/fontMetrics';
import { measureText } from '../text/textLayout';
import { objectiveNote, signs, signsTop } from './objectiveNote';
import { Sign } from './Sign';

const { fadeMs, shownMs } = SIGN;

describe('Sign', () => {
  it('shows for a while, then fades by itself and stays away', () => {
    const sign = new Sign();
    sign.update(fadeMs, true);
    expect([sign.alpha, sign.busy]).toEqual([0, false]);
    sign.say();
    sign.update(fadeMs / 2, true);
    expect(sign.alpha).toBe(0.5);
    sign.update(shownMs, true);
    expect(sign.alpha).toBe(1);
    sign.update(fadeMs / 2, true);
    expect(sign.alpha).toBe(0.5);
    sign.update(fadeMs, true);
    expect([sign.alpha, sign.busy]).toEqual([0, false]);
  });

  it('waits out a scene, and has the rest of its time after it', () => {
    const sign = new Sign();
    sign.say();
    sign.update(fadeMs, true);
    sign.update(shownMs * 9, false);
    expect([sign.alpha, sign.busy]).toEqual([0, true]);
    sign.update(fadeMs, true);
    expect(sign.alpha).toBe(1);
  });

  it('goes under the objective, clear of the player at the largest texts', () => {
    const small = { width: 320, height: 180 };
    const { font, size } = SIGN;
    const keys = [
      ...Object.values(PLACE_NAMES),
      ...NAMED_PARTS.map((part) => part.name),
      'save.done',
    ];
    for (const locale of ['fr', 'en'] as const) {
      const texts = new Translator({ fr, en }, locale);
      for (const key of keys) {
        const name = texts.t(key);
        expect(name).not.toBe(key);
        const width = measureText(name, metricsOf(font), size);
        for (let lines = 0; lines <= OBJECTIVE_NOTE.maxLines; lines++) {
          const widths = Array.from({ length: lines }, () => 100);
          const note = lines === 0 ? null : objectiveNote(widths).panel;
          const [first, second] = signs([width, width], signsTop(note)).map((sign) => sign.panel);
          if (first === undefined || second === undefined) throw new Error('A sign is missing');
          if (note !== null) expect(first.y).toBeGreaterThan(note.y + note.height);
          else expect(first.y).toBe(OBJECTIVE_NOTE.margin);
          expect(second.y).toBeGreaterThan(first.y + first.height);
          expect(second.y + second.height).toBeLessThan(small.height);
          // The player stands in the middle of the view, a tile wide.
          expect(first.x + first.width, name).toBeLessThan(small.width / 2 - 16);
        }
      }
    }
  });
});
