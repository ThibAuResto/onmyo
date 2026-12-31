import type { Leaning } from './duels';
import type { DialogueId } from './dialogues';

/** The house across the water, where the two ways part without a quarrel (docs/year-6.md, step 11). In tiles and ms. */
export const FAR_ROOM = {
  waitMs: 1300,
  panMs: 1100,
  /** Between the window and the table. */
  window: { x: 10.5, y: 3.4 },
  sees: 'y6LooksOnSchool',
  who: 'y6HeLivedThere',
  strokes: 'y6TheEvenings',
  /** Ren goes round the table, and puts the bowl back. */
  bowl: [
    { x: 11, y: 8 },
    { x: 11, y: 7 },
  ],
  speed: 1.8,
  puts: 'y6PutsTheBowl',
  /** He takes the other way than the player leans to. */
  keeps: { light: 'y6SomeoneStays', dark: 'y6JustComeBack' },
  understood: 'y6BothKnow',
} as const satisfies {
  readonly keeps: Readonly<Record<Leaning, DialogueId>>;
  readonly [key: string]: unknown;
};
