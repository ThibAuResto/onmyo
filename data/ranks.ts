import type { DialogueId } from './dialogues';

/** The first evening of year 6 (docs/year-6.md, step 2): the eye goes down the road, and stays there a while. */
export const FIRST_RANK = {
  /** The tile looked at, clear of the dialogue's band. */
  look: { x: 34, y: 15.5 },
  panMs: 2200,
  waitMs: 1300,
  there: 'y6RankThere',
  after: ['y6TomoKnows', 'y6MioLeaves'],
} as const satisfies {
  readonly there: DialogueId;
  readonly after: readonly DialogueId[];
  readonly [key: string]: unknown;
};
