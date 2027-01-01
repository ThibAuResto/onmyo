import { describe, expect, it } from 'vitest';
import { LESSONS } from '../../data/lessons';
import { RECAP } from '../../data/recap';
import { STORY } from '../../data/story';
import { TEXTS } from '../../data/i18n/texts';
import { LOCALES } from '../core/i18n/locale';
import { Progress } from '../progress/installProgress';
import { recapOf } from './recap';

const YEARS = Object.keys(RECAP).map(Number);

describe('the story so far (#586)', () => {
  it('has every year, in the order of its steps, and a text for each part', () => {
    expect(YEARS).toEqual(Object.keys(STORY).map(Number));
    for (const year of YEARS) {
      const steps = (STORY[year]?.steps ?? []).map(({ id }) => id);
      const at = (RECAP[year] ?? []).map(({ past }) => (past === null ? -1 : steps.indexOf(past)));
      expect(at[0]).toBe(-1);
      expect(at.slice(1).every((i) => i >= 0)).toBe(true);
      expect(at).toEqual([...at].sort((a, b) => a - b));
      for (const locale of LOCALES) {
        const told = (TEXTS[locale].recap as Record<string, Record<string, string>>)[year] ?? {};
        const keys = (RECAP[year] ?? []).map((_, i) => String(i + 1));
        expect(Object.keys(told).sort()).toEqual([...keys, 'title'].sort());
      }
    }
  });

  it('grows with what is lived, and says nothing of the years to come', () => {
    const progress = new Progress();
    expect(recapOf(progress, 1)).toEqual(['recap.1.1']);
    expect(recapOf(progress, 2)).toEqual([]);
    progress.live('metRen');
    progress.join('ardemont');
    expect(recapOf(progress, 1)).toEqual(['recap.1.1', 'recap.1.2']);
    progress.learn(LESSONS.captureYear1.teaches);
    expect(recapOf(progress, 1)).toHaveLength(2);
  });

  it('tells a year that is over whole', () => {
    const progress = new Progress();
    progress.nextYear();
    expect(recapOf(progress, 1)).toHaveLength(RECAP[1]?.length ?? 0);
    expect(recapOf(progress, 2)).toEqual(['recap.2.1']);
  });
});
