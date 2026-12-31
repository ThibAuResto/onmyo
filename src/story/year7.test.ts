import { describe, expect, it } from 'vitest';
import en from '../../data/i18n/en.json';
import fr from '../../data/i18n/fr.json';
import type { HouseId } from '../../data/houses';
import type { SpellId, StoryEnding } from '../core/combat/model';
import { YEAR_1_BEATS } from '../../data/year1';
import { YEAR_2_BEATS } from '../../data/year2';
import { YEAR_3_BEATS } from '../../data/year3';
import { YEAR_4_BEATS } from '../../data/year4';
import { YEAR_5_BEATS } from '../../data/year5';
import { YEAR_6_BEATS } from '../../data/year6';
import { YEAR_7 } from '../../data/year7';
import { Progress } from '../progress/installProgress';
import { parseGameSave, snapshotGame } from '../save/gameSave';
import { endingNow, objectiveOf, stepOf } from './storyNow';

const reload = (progress: Progress): Progress =>
  Progress.restore(
    parseGameSave(
      JSON.parse(
        JSON.stringify(snapshotGame(progress, { zone: 'village', spawn: 'square' }, new Date(0))),
      ) as unknown,
    ),
  );

const BOND = { method: 'bind', morale: -4, loyalty: 1, mayTurnDark: false } as const;

/** The first years of a game, whole: every spell, a creature each, how each climax went. */
function finished(years: number, ending: StoryEnding, house: HouseId = 'sagemer'): Progress {
  const progress = new Progress();
  progress.join(house);
  const lived: readonly (readonly [readonly SpellId[], string, readonly string[]])[] = [
    [['tame', 'bind'], 'iwabe', YEAR_1_BEATS],
    [['heal', 'reveal'], 'tadoro', YEAR_2_BEATS],
    [['light'], 'isabi', YEAR_3_BEATS],
    [['shield'], 'obiko', YEAR_4_BEATS],
    [['untie'], 'madeka', YEAR_5_BEATS],
    [[], 'ikunagi', YEAR_6_BEATS],
  ];
  for (const [i, [spells, species, beats]] of lived.slice(0, years).entries()) {
    progress.learn(spells);
    progress.record({ species: species as 'iwabe', ...BOND });
    for (const beat of beats) progress.live(beat as (typeof YEAR_1_BEATS)[number]);
    progress.endClimax(`year${i + 1}` as 'year1', ending);
    if (progress.year < years) progress.nextYear();
  }
  return progress;
}

describe('year 7 (#547)', () => {
  it.each(['soothed', 'repelled'] as const)('goes on from a finished year 6, %s', (ending) => {
    const before = finished(6, ending);
    const progress = reload(before);
    progress.nextYear();
    expect(progress.year).toBe(7);
    expect(progress.house).toBe(before.house);
    expect(progress.bonds).toEqual(before.bonds);
    expect(endingNow(progress)).toBe(ending);
    expect(YEAR_7.some((step) => step.id === stepOf(progress))).toBe(true);
    expect(objectiveOf(progress)).not.toBeNull();
    // And kept so by a save of the seventh year.
    expect(reload(progress)).toEqual(progress);
  });

  it.each([1, 2, 3, 4, 5, 6])('leaves a game of year %i where it was', (year) => {
    const progress = finished(year, 'soothed');
    const back = reload(progress);
    expect(back).toEqual(progress);
    expect(back.year).toBe(year);
    expect(stepOf(back)).toBe(stepOf(progress));
  });

  it('says what to do at each step, and why, in both languages', () => {
    for (const { id } of YEAR_7)
      for (const texts of [fr, en]) {
        expect(texts.objective, id).toHaveProperty(id);
        expect(texts.why, id).toHaveProperty(id);
      }
  });
});
