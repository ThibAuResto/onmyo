import type { DialogueId } from './dialogues';
import { ART_PALETTE as P } from './palette';

/** The ground shakes (docs/year-4.md): how hard, as a share of the screen, and how long. */
export interface Tremor {
  readonly shake: number;
  readonly ms: number;
}

/** The first of the year: hardly a tremor, but the water of the port draws rings with no wind. */
export const FIRST_TREMOR = {
  tremor: { shake: 0.0016, ms: 1500 },
  /** Before anyone says a word about it. */
  stillMs: 900,
  /** Where the rings start, in tiles: on either side of the pier. */
  rings: [
    { x: 11.6, y: 14.2 },
    { x: 18.3, y: 14.6 },
    { x: 9.4, y: 15.4 },
    { x: 20.8, y: 15.8 },
    { x: 12.9, y: 16.1 },
    { x: 17.2, y: 16.6 },
  ],
  ring: {
    tone: P.snow[2],
    alpha: 0.9,
    /** Half its width when it is gone, in px: a third as high, it lies on the water. */
    reach: 40,
    flat: 0.36,
    ms: 1700,
    /** Rings from one spot, one after the other. */
    each: 3,
    everyMs: 420,
    /** From one spot to the next. */
    nextMs: 130,
  },
  says: 'y4Rings',
} as const satisfies { tremor: Tremor; says: DialogueId; [key: string]: unknown };
