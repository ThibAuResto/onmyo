/** How people move (#329, #332): the rows of their sheets, drawn by src/core/art/people.ts. */
export const POSE = {
  stand: 0,
  /** The first of the walk's rows, one after the other. */
  walk: 1,
  breath: 9,
  blink: 10,
  /** The first of the run's rows. */
  run: 11,
} as const;
/** Rows of a walk, and of a run. */
const CYCLE_POSES = 8;
export const PERSON_POSES = POSE.run + CYCLE_POSES;

export const PACES = ['walk', 'run'] as const;
export type Pace = (typeof PACES)[number];
/** In tiles per second. */
export const SPEED: Readonly<Record<Pace, number>> = { walk: 4, run: 7 };

export interface Cycle {
  /** The rows of the sheet, in order. */
  readonly rows: readonly number[];
  readonly fps: number;
}

/** The poses of two steps: a leg starts each, on its way, and the walk and the run keep in step. */
const cycleFrom = (first: number): readonly number[] =>
  Array.from({ length: CYCLE_POSES }, (_, i) => first + i);
/** Two steps each: over two tiles at a walk, a foot landing as each is reached, over three at a run. */
export const PERSON_CYCLES: Readonly<Record<Pace, Cycle>> = {
  walk: { rows: cycleFrom(POSE.walk), fps: 16 },
  run: { rows: cycleFrom(POSE.run), fps: 19 },
};
/** A creature's sheet is its walk, its first row standing. It runs with the same, faster. */
const CREATURE_ROWS = [0, 1, 2, 3];
export const CREATURE_CYCLES: Readonly<Record<Pace, Cycle>> = {
  walk: { rows: CREATURE_ROWS, fps: 8 },
  run: { rows: CREATURE_ROWS, fps: 13 },
};

/** How far into its two steps a row is, as an angle; null for one who stands. */
export function strideOf(row: number): { readonly pace: Pace; readonly phase: number } | null {
  for (const pace of PACES) {
    const step = PERSON_CYCLES[pace].rows.indexOf(row);
    if (step >= 0) return { pace, phase: (step / CYCLE_POSES) * 2 * Math.PI };
  }
  return null;
}

/**
 * Who stands breathes, and blinks every other breath. In ms. The blink is drawn
 * breathing in: it must fall in the first half of a breath, or the head jumps.
 */
export const IDLE = { breathMs: 2400, blinkEveryMs: 4800, blinkAtMs: 700, blinkMs: 130 } as const;

/** The row of one who stands, at that time. */
export function idleRow(ms: number): number {
  const sinceBlink = (ms % IDLE.blinkEveryMs) - IDLE.blinkAtMs;
  if (sinceBlink >= 0 && sinceBlink < IDLE.blinkMs) return POSE.blink;
  return ms % IDLE.breathMs < IDLE.breathMs / 2 ? POSE.stand : POSE.breath;
}
