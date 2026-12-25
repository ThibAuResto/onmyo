import type { DialogueId } from './dialogues';
import type { SheetKey } from './characters';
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

/** The rice field opens in two (docs/year-4.md, step 3): the creatures knew before anyone. */
export const FIELD_SPLITS = {
  /** Those that run by, whoever was caught: from where, in tiles, and how late, in ms. */
  runs: [
    { sheet: 'tsuzumo', x: 14, y: 14, late: 0 },
    { sheet: 'teruga', x: 12, y: 13, late: 300 },
    { sheet: 'tadoro', x: 13, y: 15, late: 700 },
    { sheet: 'tsuzumo', x: 11, y: 14, late: 1300 },
    { sheet: 'teruga', x: 12, y: 15, late: 1700 },
  ] satisfies readonly { sheet: SheetKey; x: number; y: number; late: number }[],
  /** Out by the way to the school, in tiles, and how fast, in tiles per second. */
  out: 41,
  speed: 8,
  tremor: { shake: 0.006, ms: 2600 },
  /** The crack, from north to south, in tiles; its half width once open, in px. */
  crack: {
    line: [
      { x: 25.2, y: 3 },
      { x: 26.9, y: 6.5 },
      { x: 26.6, y: 9.5 },
      { x: 27.3, y: 12.4 },
      { x: 26.2, y: 14.6 },
      { x: 27.6, y: 17 },
      { x: 26.9, y: 19.8 },
      { x: 28.3, y: 22.5 },
    ],
    half: 15,
    ragged: 7,
    openMs: 2300,
    dark: P.ink,
    lip: P.snow[0],
    earth: P.earth[0],
  },
  /** The headmaster walks up from the school. */
  comes: { from: { x: 39, y: 14 }, to: { x: 36, y: 14 }, speed: 3 },
  says: {
    run: 'y4CreaturesRun',
    split: 'y4FieldOpens',
    shut: 'y4DirectorShuts',
  },
} as const satisfies {
  tremor: Tremor;
  says: Readonly<Record<string, DialogueId>>;
  [key: string]: unknown;
};
