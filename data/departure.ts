import type { SpeciesId } from './combat/creatures';
import type { StepId } from './story';
import type { CaptureMethod } from '../src/core/combat/model';

/**
 * The night of the harvest moon (docs/year-2.md, step 5): the creatures of the
 * walled garden turn their backs to the moon and leave in file. Those of the
 * player never do.
 */
export const DEPARTURE = {
  /** The steps the students' creatures wait in the garden for it. */
  steps: ['y2Feast', 'y2Departure'],
  /** The students' creatures, in no order: the nearest to the gate goes first. */
  file: [
    { species: 'hayute', method: 'tame' },
    { species: 'iwabe', method: 'bind' },
    { species: 'tsuzumo', method: 'tame' },
    { species: 'hayute', method: 'bind' },
    { species: 'teruga', method: 'tame' },
    { species: 'iwabe', method: 'tame' },
    { species: 'hayute', method: 'tame' },
    { species: 'tsuzumo', method: 'bind' },
    { species: 'hayute', method: 'bind' },
    { species: 'iwabe', method: 'bind' },
  ],
  /** Of the player's own, seen among them at most: the file needs room. */
  own: 4,
  /** How many are past before Sensei Hoshi stops the others. */
  passing: 5,
  /** Tiles per second, and ms between two of the file. */
  speed: 3.4,
  everyMs: 380,
  /** The column of the gate they go through, and the row of the road they take west. */
  gate: 'gardenGate',
  way: { x: 21, y: 14 },
  /** Where they leave the picture, where he steps in, and the gap between two he holds. */
  out: -2,
  line: 13,
  gap: 1.1,
  /** What the camera looks at: the garden, then the road, in tiles. */
  looks: { garden: { x: 22, y: 18 }, road: { x: 13, y: 14 } },
} as const satisfies {
  steps: readonly StepId[];
  file: readonly { species: SpeciesId; method: CaptureMethod }[];
  [key: string]: unknown;
};
