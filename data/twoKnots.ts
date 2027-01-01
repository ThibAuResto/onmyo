import { ART_PALETTE as P } from './palette';
import type { DialogueId } from './dialogues';

/** The ceremony on the sand (docs/year-7.md, step 6): one word, two gestures. */
export const TWO_KNOTS = {
  /** The circle the priest draws: its middle in tiles, its size in px. */
  circle: { x: 15.5, y: 20.9, rx: 72, ry: 34, ms: 2600, dashes: 72, tones: [P.ink, P.straw[3]] },
  /** Over the sand, for the knots. */
  knot: { x: 15.5, y: 20.9 },
  says: {
    draws: 'y7CircleDrawn',
    word: 'y7MusubiWord',
    rice: 'y7NaoRice',
    laugh: 'y7RiceLaugh',
    unties: 'y7UntieLearnt',
    untied: 'y7Untied',
    again: 'y7UntieAgain',
    ties: 'y7TieLearnt',
    tied: 'y7Tied',
    ends: 'y7PriestAsksNothing',
  },
  /** The gesture that comes best to the player, and the other, that comes best to Ren. */
  best: {
    light: { player: 'y7BestUntie', ren: 'y7RenTies', method: 'bind' },
    dark: { player: 'y7BestTie', ren: 'y7RenUnties', method: 'tame' },
  },
} as const satisfies {
  readonly says: Readonly<Record<string, DialogueId>>;
  readonly best: Readonly<
    Record<
      'light' | 'dark',
      { readonly player: DialogueId; readonly ren: DialogueId; readonly method: 'tame' | 'bind' }
    >
  >;
  readonly [key: string]: unknown;
};
