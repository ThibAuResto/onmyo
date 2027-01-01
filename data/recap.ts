import type { StepId } from './story';

/** One sentence of the notebook's story page (#586): told once the step is behind, or from the year's first day. */
export interface RecapPart {
  /** Text key. */
  readonly text: string;
  readonly past: StepId | null;
}

/**
 * What the player lived, year after year, for who comes back to the game after
 * a while. Nothing here depends on a choice, nor says what comes next.
 */
const past = (year: number, ...steps: readonly (StepId | null)[]): readonly RecapPart[] =>
  steps.map((step, i) => ({ text: `recap.${year}.${i + 1}`, past: step }));

export const RECAP: Readonly<Record<number, readonly RecapPart[]>> = {
  1: past(1, null, 'ceremony', 'firstMoon', 'rival', 'climax', 'call'),
  2: past(2, null, 'y2Departure', 'y2Report', 'y2Wolf', 'y2Stone', 'y2Mist'),
  3: past(3, null, 'y3Coast', 'y3Toki', 'y3Shinro', 'y3Stone', 'y3Lanterns'),
  4: past(4, null, 'y4Hill', 'y4Road', 'y4Yurazu', 'y4Eye', 'y4Bells'),
  5: past(5, null, 'y5Guardian', 'y5Truth', 'y5Chalk', 'y5Parade', 'y5Door'),
  6: past(6, null, 'y6Chalk', 'y6Gate3', 'y6Keeper', 'y6House', 'y6Answer'),
  7: past(7, null, 'y7Lamp', 'y7Register', 'y7Knot', 'y7Hoshi', 'y7Rest'),
};
