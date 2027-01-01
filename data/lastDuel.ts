import type { DialogueId } from './dialogues';
import type { DuelId, Leaning } from './duels';

/** The seventh duel, and the only one neither wants to win (docs/year-7.md, step 10). */
export const LAST_DUEL = {
  duel: 'rivalYear7',
  waitMs: 1200,
  /** What he says for the ending the player does not want. */
  bars: { light: 'y7RenBarsLight', dark: 'y7RenBarsDark' },
  /** Beaten: his shiki, last out, stands by him, at his feet; then he steps aside. */
  shiki: { x: -1, y: 1 },
  aside: [
    { x: 10, y: 5 },
    { x: 11, y: 6 },
  ],
  speed: 1.8,
  steps: { light: 'y7RenStepsLight', dark: 'y7RenStepsDark' },
  /** Lost, he sits on the spot: how much of him no longer shows, in px, and how far down he goes. */
  seated: { crop: 13, down: 6 },
} as const satisfies {
  readonly duel: DuelId;
  readonly bars: Record<Leaning, DialogueId>;
  readonly steps: Record<Leaning, DialogueId>;
  readonly [key: string]: unknown;
};
