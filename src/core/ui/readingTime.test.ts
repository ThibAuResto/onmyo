import { describe, expect, it } from 'vitest';
import { EXAMS } from '../../../data/exams';
import { TEXTS } from '../../../data/i18n/texts';
import { SKIPS } from '../../../data/story';
import { INTERLUDE } from '../../../data/ui/washi';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { metricsOf } from '../text/fontMetrics';
import { wrapText } from '../text/textLayout';
import { clearOfPlayer, objectiveNote } from './objectiveNote';
import { readingMs } from './readingTime';

const pages: readonly string[] = [
  ...Object.values(SKIPS).flatMap((skip) => [...skip.lines]),
  ...Object.values(EXAMS).flatMap(({ interlude }) => [...interlude.before, ...interlude.after]),
];

describe('the words on black (#431)', () => {
  it('stay longer the longer they are, and never flash by', () => {
    expect(readingMs('Au port')).toBe(INTERLUDE.hold.leastMs);
    expect(readingMs('a'.repeat(100))).toBeGreaterThan(7000);
  });

  it.each(LOCALES)('%s: can all be read, at an easy pace, on the smallest screen', (locale) => {
    const t = new Translator(TEXTS, locale);
    const { font, size, margin } = INTERLUDE.text;
    for (const key of pages) {
      const text = t.t(key);
      expect(text, key).not.toBe(key);
      // Two hundred words a minute at most.
      expect(readingMs(text), key).toBeGreaterThan((text.split(' ').length / 200) * 60_000);
      const lines = wrapText(text, metricsOf(font), size, 320 - 2 * margin);
      expect(lines.length * size * 1.3, key).toBeLessThan(180);
    }
  });
});

describe('why the story asks for it', () => {
  it('leaves the player in sight', () => {
    const { panel } = objectiveNote([210, 210], [210, 210]);
    expect(clearOfPlayer(panel, { width: 640, height: 360 })).toBe(true);
    expect(clearOfPlayer(panel, { width: 320, height: 180 })).toBe(false);
  });
});
