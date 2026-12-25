import { ART_PALETTE as P } from './palette';

/** What rises from the hot springs of the pass (docs/year-4.md, step 7). */
export const STEAM = {
  /** Of the springs' tiles, the share that steams. */
  share: 0.85,
  /** Once Yurazu is nailed down: the springs cool (docs/year-4.md, step 8). */
  cooled: { climax: 'year4', ending: 'repelled', share: 0.3 },
  /** From the water to nothing, and how high it goes, in px. */
  lifeMs: 4200,
  rise: 62,
  /** How far it is carried aside on its way. */
  drift: 14,
  /** Its radius at first, then at the end, in px. */
  radius: [7, 19],
  alpha: 0.42,
  /** Whole steps, not a slide: pixel art. */
  steps: 6,
  tone: P.snow[3],
} as const;
