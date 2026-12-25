/**
 * Year 3 of the story (docs/year-3.md), on the engine of data/story.ts. It is
 * still to be made, and the objective says so. Texts are provisional.
 */
import type { StepDef } from '../src/core/story/steps';
import type { StoryState, TimeSkip, YearDef } from './story';
import { WOODS_MIST } from './year2';

export const YEAR_3_BEATS = [] as const;

export const YEAR_3 = [{ id: 'y3Soon', done: () => false }] as const satisfies readonly StepDef<
  string,
  StoryState
>[];

export const YEAR_3_SKIPS = {} as const satisfies Record<string, TimeSkip>;

export const year3: YearDef = {
  season: 'spring',
  steps: YEAR_3,
  sought: {},
  nights: [],
  evenings: {},
  garden: {},
  revealHints: [],
  fieldsOpen: [],
  decor: [{ zone: 'outdoor', steps: ['y3Soon'], props: WOODS_MIST }],
  companions: [],
  heldWays: [],
  cast: [],
  absent: [],
  lines: [],
  usual: [],
  scenes: [],
  spots: [{ zone: 'outdoor', area: 'woods-way', steps: ['y3Soon'], dialogue: 'y3Mist' }],
  duels: [],
};
