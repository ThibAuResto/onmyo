import type { DialogueId } from './dialogues';

/** The feast of the flowers (docs/year-5.md, step 4): a long meal, then one petal. */
export const BLOSSOM = {
  /** Between two who speak. */
  beatMs: 500,
  rice: ['y5Rice1', 'y5Rice2', 'y5Rice3', 'y5Rice4', 'y5Rice5'],
  toast: ['y5Toast1', 'y5Toast2', 'y5Toast3'],
  laughs: 'y5RenLaughs',
  /** By the player's answer. */
  answers: ['y5RenPlace', 'y5RenWhile'],
  wind: 'y5WindTurns',
  falls: 'y5PetalFalls',
  up: 'y5RenUp',
  /** Nobody speaks before it. */
  silenceMs: 1400,
  /** Ren's bowl, on the table before him: from his tile, in px. */
  bowl: { x: 2, y: -34 },
  /** Where the petal comes from, from the bowl, how far it swings, and in how long. */
  from: { x: -70, y: -150 },
  swing: 14,
  fallMs: 3800,
  petal: { width: 5, height: 3 },
  /** The shiki starts up: in px. */
  start: 7,
} as const satisfies { readonly [key: string]: unknown; readonly rice: readonly DialogueId[] };
