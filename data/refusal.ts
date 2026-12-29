import type { DialogueId } from './dialogues';
import type { Leaning } from './duels';

/** Under the figure of Ren's house, at the old hearth (docs/year-5.md, step 11). */
export const REFUSAL = {
  silenceMs: 1600,
  reads: 'y5RenReadsTwice',
  /** He keeps the opposite of what the player would, by the way they lean. */
  keeps: { light: 'y5RenNotEnough', dark: 'y5RenOneCould' },
  leaves: 'y5RenGetsUp',
} as const satisfies {
  readonly keeps: Readonly<Record<Leaning, DialogueId>>;
  readonly [key: string]: unknown;
};
