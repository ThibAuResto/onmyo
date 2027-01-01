import type { DialogueId } from './dialogues';
import type { DuelId, Leaning } from './duels';

/** One duel a year, at the torii of the shrine, like the first time (docs/year-6.md, step 9). */
export const ONCE_MORE = {
  duel: 'rivalYear6',
  /** What he says as one comes up to him. */
  waits: 'y6RenWaits',
  waitMs: 1200,
  panMs: 1200,
  /** Those behind his shiki, once it is over: round him, before the torii, in tiles from him. */
  line: [
    { x: -2.2, y: 1.1 },
    { x: -1.1, y: 0.6 },
    { x: 2.1, y: 0.4 },
    { x: 1.8, y: 1.6 },
  ],
  sees: { light: 'y6ThreeBound', dark: 'y6NoneBound' },
  asks: { light: 'y6RenThatWay', dark: 'y6RenTheOther' },
  stops: 'y6RenPutsAway',
  thanks: 'y6RenThanks',
} as const satisfies {
  readonly duel: DuelId;
  readonly sees: Record<Leaning, DialogueId>;
  readonly asks: Record<Leaning, DialogueId>;
  readonly [key: string]: unknown;
};
